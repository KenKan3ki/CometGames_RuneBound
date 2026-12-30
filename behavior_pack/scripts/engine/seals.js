// Seals on held and worn gear, when something happens to the player. What a seal can do is listed in seal_hooks.js.
import { system } from "@minecraft/server";
import { makeCtx } from "./api.js";
import { inventoryOf } from "./book.js";
import { classOf, isClassWeapon } from "./classes.js";
import { HOLDER, equippedGear, gearName, readGear, saveGear, sealsOf, writeGear } from "./gear.js";
import { takeHealth, takenNow } from "./hits.js";
import { notify } from "./notify.js";
import { get, itemName } from "./registry.js";
import { anySeal, runSeals, sealDamage } from "./seal_hooks.js";
import { st } from "./state.js";

/** Something happened to the player: let the seals they hold and wear answer it. `hook` is one of the functions in seal_hooks.js. */
export function sealsAnswer(player, hook, ...args) {
  if (!anySeal(hook)) return;
  const ids = sealsOf(equippedGear(player)).filter((id) => get(id)[hook]);
  if (ids.length) runSeals(ids, hook, makeCtx(player, "other", { cls: classOf(player) }).sure(), ...args);
}

/** This player's weapon or arrow hurt a mob: what their seals add to it (a skill's own damage has it already, api.js hurt). */
export function weaponHurt(player, mob, damage, cause = "entityAttack") {
  if (!mob?.isValid || !(damage > 0)) return;
  let h; try { h = mob.getComponent("minecraft:health"); } catch { return; }
  if (!h || !(h.currentValue > 0)) return;
  const max = h.effectiveMax || 20, hp = Math.min(max, h.currentValue + damage + takenNow(mob));
  const more = sealDamage(player, () => makeCtx(player, "other", { cls: classOf(player) }).sure(), mob, { damage, hp, max });
  takeHealth(mob, more, { quiet: true, cause, damagingEntity: player });
}

const removeSeal = (data, id) => { const i = data.seals.indexOf(id); if (i >= 0) data.seals[i] = null; };
const partFor = (stack) => (isClassWeapon(stack.typeId) ? "hand" : "chest");   // armor pieces share their triggers

/** Player died: gear with a savesItem seal (Soulbound) is pulled out of the drops and returned on respawn.
 * @param {import("@minecraft/server").Player} player */
export function onPlayerDeath(player) {
  const dim = player.dimension, loc = player.location, id = player.id;
  system.runTimeout(() => {
    let items = [];
    try { items = dim.getEntities({ type: "minecraft:item", location: loc, maxDistance: 8 }); } catch { return; }
    for (const e of items) {
      const stack = e.getComponent("minecraft:item")?.itemStack;
      if (!stack || stack.maxAmount !== 1 || stack.getDynamicProperty(HOLDER) !== id) continue;
      const data = readGear(stack, partFor(stack)), saver = data.seals.find((s) => s && get(s)?.savesItem);
      if (!saver) continue;
      if (get(saver).singleUse) removeSeal(data, saver);
      writeGear(stack, data);
      st(player).savedItems.push({ stack, seal: saver });
      e.remove();
    }
  }, 2);
}

/** @param {import("@minecraft/server").Player} player */
export function onPlayerRespawn(player) {
  const s = st(player), bag = inventoryOf(player);
  for (const { stack, seal } of s.savedItems) {
    const name = gearName(stack), left = bag.addItem(stack), def = get(seal);
    if (left) player.dimension.spawnItem(left, player.location);
    notify(player, `§bYour ${itemName(def)} saved your ${name}${def.singleUse ? " and shattered" : ""}.`, 80);
  }
  s.savedItems = [];
}

/** Player took damage: run onLowHealth seals (held or worn) when health falls to their threshold.
 * @param {import("@minecraft/server").Player} player */
export function onLowHealth(player) {
  if (!anySeal("onLowHealth")) return;
  const health = player.getComponent("minecraft:health");
  if (!health || health.currentValue <= 0) return;
  const done = new Set();   // the same seal on two pieces fires once
  for (const g of equippedGear(player)) for (const id of g.data.seals) {
    const def = id && get(id);
    if (!def?.onLowHealth || done.has(id) || health.currentValue > (def.lowHealthAt ?? 4)) continue;
    done.add(id);
    if (!def.onLowHealth(makeCtx(player, "other", { cls: classOf(player) })) || !def.singleUse) continue;
    removeSeal(g.data, id);
    saveGear(player, { part: g.part, id: g.id, typeId: g.stack.typeId }, g.data);
  }
}
