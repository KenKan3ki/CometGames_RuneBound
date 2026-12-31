// Seals on held and worn gear, when something happens to the player. What a seal can do is listed in seal_hooks.js.
import { EnchantmentType, ItemStack, system } from "@minecraft/server";
import { attempt } from "./attempt.js";
import { makeCtx } from "./api.js";
import { inventoryOf } from "./book.js";
import { classOf, isClassWeapon } from "./classes.js";
import { GEAR_ID, HOLDER, equippedGear, gearName, readGear, saveGear, sealsOf, writeGear } from "./gear.js";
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
/** `dealt`: with what a skill arrow's level and runes added. */
export function weaponHurt(player, mob, damage, cause = "entityAttack", dealt = damage) {
  if (!mob?.isValid || !(damage > 0)) return;
  let h; try { h = mob.getComponent("minecraft:health"); } catch { return; }
  if (!h || !(h.currentValue > 0)) return;
  const max = h.effectiveMax || 20, hp = Math.min(max, h.currentValue + damage + takenNow(mob));
  const more = sealDamage(player, () => makeCtx(player, "other", { cls: classOf(player) }).sure(), mob, { damage: dealt, hp, max });
  takeHealth(mob, more, { quiet: true, cause, damagingEntity: player });
}

const removeSeal = (data, id) => { const i = data.seals.indexOf(id); if (i >= 0) data.seals[i] = null; };
const partFor = (stack) => (isClassWeapon(stack.typeId) ? "hand" : "chest");   // armor pieces share their triggers

// What Soulbound saved waits for the respawn on the player, written out in a dynamic property: that also survives leaving, or closing the world, on the
// death screen. The item itself waits in `kept`, and is used if the world is still open.
// shortcut: an item built again from the text has no armor trim (scripts can't read those); only after leaving on the death screen.
const SAVED = "mcrpg:soulbound", kept = new Map();   // kept: gear id -> the item
const savedOf = (player) => { try { return JSON.parse(String(player.getDynamicProperty(SAVED) ?? "[]")); } catch { return []; } };
const part = (stack, name) => { try { return stack.getComponent(name); } catch { return undefined; } };
function writeOut(stack) {
  return { id: stack.typeId, name: stack.nameTag, lore: stack.getLore(), damage: part(stack, "minecraft:durability")?.damage, color: part(stack, "minecraft:dyeable")?.color,
    ench: part(stack, "minecraft:enchantable")?.getEnchantments().map((e) => [e.type.id, e.level]), props: Object.fromEntries(stack.getDynamicPropertyIds().map((k) => [k, stack.getDynamicProperty(k)])) };
}
function buildAgain({ id, name, lore, damage, color, ench, props }) {
  const stack = new ItemStack(id, 1);
  if (name) stack.nameTag = name;
  stack.setLore(lore);
  for (const k in props) stack.setDynamicProperty(k, props[k]);
  if (damage) attempt("soulbound wear", () => { part(stack, "minecraft:durability").damage = damage; });
  if (color) attempt("soulbound color", () => { part(stack, "minecraft:dyeable").color = color; });
  for (const [type, level] of ench ?? []) attempt("soulbound enchantment", () => part(stack, "minecraft:enchantable").addEnchantment({ type: new EnchantmentType(type), level }));
  return stack;
}

/** Player died: gear with a savesItem seal (Soulbound) is pulled out of the drops and returned on respawn.
 * @param {import("@minecraft/server").Player} player */
export function onPlayerDeath(player) {
  const dim = player.dimension, loc = player.location, id = player.id;
  system.runTimeout(() => {
    if (!player.isValid) return;   // gone already: it stays on the ground
    let items = [];
    try { items = dim.getEntities({ type: "minecraft:item", location: loc, maxDistance: 8 }); } catch { return; }
    for (const e of items) attempt("soulbound", () => {
      const stack = e.getComponent("minecraft:item")?.itemStack;
      if (!stack || stack.maxAmount !== 1 || stack.getDynamicProperty(HOLDER) !== id) return;
      const data = readGear(stack, partFor(stack)), saver = data.seals.find((s) => s && get(s)?.savesItem);
      if (!saver) return;
      if (get(saver).singleUse) removeSeal(data, saver);
      writeGear(stack, data);
      player.setDynamicProperty(SAVED, JSON.stringify([...savedOf(player), { seal: saver, item: writeOut(stack) }]));   // first: if this fails, it stays on the ground
      kept.set(stack.getDynamicProperty(GEAR_ID), stack);
      e.remove();
    });
    if (player.getComponent("minecraft:health")?.currentValue > 0) onPlayerRespawn(player);   // back already (the game rule for respawning at once): don't keep it until the next death
  }, 2);
}

/** Back in the world, after a respawn or by joining again: what Soulbound saved.
 * @param {import("@minecraft/server").Player} player */
export function onPlayerRespawn(player) {
  const saved = savedOf(player), bag = inventoryOf(player);
  if (!saved.length) return;
  player.setDynamicProperty(SAVED, undefined);
  for (const { seal, item } of saved) attempt("soulbound", () => {
    const key = item.props[GEAR_ID], stack = kept.get(key) ?? buildAgain(item), name = gearName(stack), def = get(seal);
    kept.delete(key);
    const left = bag.addItem(stack);
    if (left) player.dimension.spawnItem(left, player.location);
    notify(player, `§bYour ${itemName(def)} saved your ${name}${def.singleUse ? " and shattered" : ""}.`, 80);
  });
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
export const __test = { kept };
