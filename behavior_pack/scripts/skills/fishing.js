// Fishing. The game has no "caught a fish" event, so this puts two things together: the bobber goes away, and a new item appears at its place in the
// same moment. Tried on John's PS5 (Dec 30, test pack 1.0.8): 20 of 20 catches seen, nothing else taken for one; at most 1.1 blocks and 0 ticks apart.
import { ItemStack, system, world } from "@minecraft/server";
import { attempt } from "../engine/attempt.js";
import { newItem } from "../engine/lore.js";
import { notify } from "../engine/notify.js";
import { creative, gain, has, lucky, ready } from "./side.js";
import { WORN_SCROLL } from "./worn.js";

const HOOK = "minecraft:fishing_hook", ROD = "minecraft:fishing_rod";
const NEAR = 2.5, SAME = 2;   // blocks and ticks between the bobber's last place and the catch
const lines = new Map();      // bobber id -> { hook, player, dim, at, gone: the tick it went }
let items = [];               // items that just appeared: { entity, at, dim, tick }

const holdsRod = (p) => { try { const eq = p.getComponent("minecraft:equippable"); return ["Mainhand", "Offhand"].some((s) => eq.getEquipment(s)?.typeId === ROD); } catch { return false; } };
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

world.afterEvents.entitySpawn.subscribe(({ entity, cause }) => {
  if (!lines.size || cause === "Loaded") return;
  try { if (entity.typeId === "minecraft:item") items.push({ entity, at: { ...entity.location }, dim: entity.dimension.id, tick: system.currentTick }); } catch { /* picked up */ }
});
world.beforeEvents.entityRemove.subscribe(({ removedEntity }) => {
  const l = lines.get(removedEntity.id);
  if (!l) return;
  l.gone ??= system.currentTick;
  try { l.at = { ...removedEntity.location }; } catch { /* its last place is known */ }
});
/** Every tick: find the bobbers of players with a rod (their spawn event didn't come on the PS5), follow them, and settle the lines that came in. */
function tick() {
  const now = system.currentTick;
  for (const p of world.getAllPlayers()) {
    if (!holdsRod(p)) continue;
    for (const hook of p.dimension.getEntities({ type: HOOK, location: p.location, maxDistance: 48 })) {
      if (lines.has(hook.id)) continue;
      let owner; try { owner = hook.getComponent("minecraft:projectile")?.owner; } catch { /* gone */ }
      if (owner?.id === p.id) lines.set(hook.id, { hook, player: p, dim: hook.dimension.id, at: { ...hook.location } });
    }
  }
  for (const [id, l] of lines) {
    if (l.gone === undefined) { try { l.at = { ...l.hook.location }; } catch { l.gone = now; } }
    else if (now - l.gone > SAME) { lines.delete(id); attempt("fishing", () => reeled(l)); }
  }
  if (items.length) items = lines.size ? items.filter((i) => now - i.tick <= 6) : [];
}
system.runInterval(() => attempt("fishing", tick), 1);

/** A line came in: with a new item at its place, that's a catch. */
function reeled(l) {
  const hit = items.filter((i) => !i.used && i.dim === l.dim && Math.abs(i.tick - l.gone) <= SAME && far(i.at, l.at) <= NEAR).sort((a, b) => far(a.at, l.at) - far(b.at, l.at))[0];
  if (!hit || !l.player.isValid || creative(l.player)) return;
  hit.used = true;
  caught(l.player, hit.entity);
}

const FISH = new Set(["cod", "salmon", "tropical_fish", "pufferfish"].map((n) => `minecraft:${n}`));
const TREASURE = new Set(["bow", "enchanted_book", "name_tag", "nautilus_shell", "saddle"].map((n) => `minecraft:${n}`));
const SEA = ["minecraft:ink_sac", "minecraft:prismarine_shard", "minecraft:nautilus_shell"];
const XP = { fish: 25, junk: 10, treasure: 60 };
export function kindOf(stack) {
  if (FISH.has(stack.typeId)) return "fish";
  if (TREASURE.has(stack.typeId)) return "treasure";
  try { if (stack.typeId === ROD && stack.getComponent("minecraft:enchantable")?.getEnchantments().length) return "treasure"; } catch { /* a plain rod */ }
  return "junk";
}
const give = (player, stack) => { try { player.dimension.spawnItem(stack, player.location); } catch { /* left */ } };

function caught(player, entity) {
  let stack; try { stack = entity.getComponent("minecraft:item").itemStack; } catch { return; }   // gone already
  let kind = kindOf(stack);
  if (kind === "junk" && has(player, "angler")) {   // Master Angler: a fish flies on in its place
    const fish = new ItemStack(Math.random() < 0.7 ? "minecraft:cod" : "minecraft:salmon", 1), e = entity.dimension.spawnItem(fish, entity.location), v = entity.getVelocity();
    entity.remove();
    e.clearVelocity(); e.applyImpulse(v);
    stack = fish; kind = "fish";
  }
  gain(player, "fishing", XP[kind]);
  if (kind === "fish" && lucky(player, "fishing")) give(player, new ItemStack(stack.typeId, 1));
  if (has(player, "sea_finds") && Math.random() < 1 / 5) give(player, new ItemStack(SEA[Math.floor(Math.random() * SEA.length)], 1));
  if (has(player, "bottle") && Math.random() < 1 / 25) { give(player, newItem(WORN_SCROLL)); notify(player, "§eMessage in a Bottle:§r a Worn Scroll"); }
}
ready("fishing");
