// The Rune Forge (0.80.0, branch rune-machines): a furnace run by a Heat rune. Version A of John's six machines: "smelts faster and melts snow and ice around it".
// Nobody rides it and it has no screen. You use it:
//   with something it can smelt   it takes the whole stack (up to HOLDS items waiting)
//   with Refined Amethyst         the crystal goes in; the one that was in comes back to you
//   with an empty hand            what's done comes out. Crouching, everything comes out and it's packed up
// While it has fuel and something to smelt it works: one item every EVERY seconds (five times Minecraft's furnace), COST of the 100 in a crystal for each,
// its fire and Heat rune light (mcrpg:lit), and it melts snow and ice within MELT blocks. What it smelts into what: engine/smelts.js.
import { ItemStack, system } from "@minecraft/server";
import { giveItem } from "./book.js";
import { EMPTY, FULL, USED, crystal, fuelIn, give } from "./fuel.js";
import * as FX from "./fx.js";
import { refuse } from "./refuse.js";
import { loaded } from "./ships.js";
import { SMELTS } from "./smelts.js";
import { st } from "./state.js";

export const FORGE = "mcrpg:rune_forge", EVERY = 2, COST = 1, HOLDS = 256, MELT = 4, TRIES = 30;
const KEY = "mcrpg:forge", CRYSTALS = new Set([FULL, USED, EMPTY]);
const MELTS = { "minecraft:snow_layer": "minecraft:air", "minecraft:snow": "minecraft:air", "minecraft:ice": "minecraft:water", "minecraft:frosted_ice": "minecraft:water" };

/** { c: fuel in its crystal, -1 with none; in: [[id, n]] waiting; out: [[id, n]] done; t: seconds toward the next one } */
export function stateOf(forge) {
  try { const s = JSON.parse(String(forge.getDynamicProperty(KEY) ?? "")); if (s && Array.isArray(s.in)) return s; } catch { /* new */ }
  return { c: -1, in: [], out: [], t: 0 };
}
const save = (forge, s) => forge.setDynamicProperty(KEY, JSON.stringify(s));
const count = (list) => list.reduce((n, [, k]) => n + k, 0);
const add = (list, id, n) => { const had = list.find(([x]) => x === id); if (had) had[1] += n; else list.push([id, n]); };
/** Stacks of at most 64, or the item's own limit. */
function handOut(player, list) {
  for (const [id, n] of list) for (let left = n; left > 0;) {
    let stack; try { stack = new ItemStack(id, 1); } catch { left = 0; continue; }
    stack.amount = Math.min(left, stack.maxAmount || 64); left -= stack.amount; give(player, stack);
  }
}
const backCrystal = (s) => (s.c < 0 ? undefined : s.c >= 100 ? new ItemStack(FULL, 1) : crystal(s.c));

/** world.beforeEvents.playerInteractWithEntity. True if it was the forge. */
export function onForge(ev) {
  const { player, target: forge } = ev;
  if (forge?.typeId !== FORGE) return false;
  const s0 = st(player), again = system.currentTick - (s0.usedForgeAt ?? -99) <= 8;   // holding the button repeats it
  s0.usedForgeAt = system.currentTick; s0.sentAwayAt = system.currentTick;   // this press doesn't cast (send_away.js)
  ev.cancel = true;
  if (!again) system.run(() => { try { useForge(player, forge); } catch { /* left, or unloaded */ } });
  return true;
}
export function useForge(player, forge) {
  if (!forge.isValid || !player.isValid) return;
  const s = stateOf(forge), inv = player.getComponent("minecraft:inventory").container, slot = player.selectedSlotIndex, held = inv.getItem(slot);
  if (held && CRYSTALS.has(held.typeId)) {   // fuel in, the old crystal back
    const one = held.clone(); one.amount = 1; const old = backCrystal(s);
    if (held.amount > 1) { held.amount--; inv.setItem(slot, held); } else inv.setItem(slot, undefined);
    s.c = fuelIn(one); save(forge, s); if (old) give(player, old);
    FX.sound(forge.dimension, "chime.amethyst_block", forge.location, { pitch: 1.2 }); return;
  }
  if (held && SMELTS[held.typeId]) {   // as much of the stack as there's room for
    const room = HOLDS - count(s.in), take = Math.min(room, held.amount);
    if (take <= 0) { refuse(player); return; }
    add(s.in, held.typeId, take); save(forge, s);
    if (take < held.amount) { held.amount -= take; inv.setItem(slot, held); } else inv.setItem(slot, undefined);
    FX.sound(forge.dimension, "random.pop", forge.location, { pitch: 0.7 }); return;
  }
  if (held) { refuse(player); return; }
  if (player.isSneaking) {   // everything back, and the forge into your bag
    handOut(player, [...s.out, ...s.in]); const c = backCrystal(s); if (c) give(player, c);
    FX.sound(forge.dimension, "random.pop", forge.location, { pitch: 0.8 }); forge.remove(); giveItem(player, "rune_forge"); return;
  }
  if (!s.out.length) { refuse(player); return; }
  handOut(player, s.out); s.out = []; save(forge, s);
  FX.sound(forge.dimension, "random.orb", forge.location, { pitch: 0.8 });
}

/** Every second: each forge smelts and melts, or goes cold. */
export function tickForges() {
  for (const forge of loaded("rune_forge")) try { tend(forge); } catch { /* unloaded, or packed up */ }
}
export function tend(forge) {
  const s = stateOf(forge), works = s.in.length > 0 && s.c >= COST;
  if (forge.getProperty("mcrpg:lit") !== (works ? 1 : 0)) forge.setProperty("mcrpg:lit", works ? 1 : 0);
  if (!works) { if (s.t) { s.t = 0; save(forge, s); } return; }
  if (++s.t >= EVERY) {
    s.t = 0; const next = s.in[0]; next[1]--; if (next[1] <= 0) s.in.shift();
    add(s.out, SMELTS[next[0]], 1); s.c = Math.max(0, s.c - COST);
  }
  save(forge, s); melt(forge); burn(forge);
}
/** A flame and a wisp of smoke at its mouth each second, and a soft crackle every four, only with somebody near. */
function burn(forge) {
  const { x, y, z } = forge.location, dim = forge.dimension;
  if (!dim.getPlayers({ location: forge.location, maxDistance: 16, closest: 1 }).length) return;
  const a = forge.getRotation().y * Math.PI / 180, side = (Math.random() - 0.5) * 0.5, at = { x: x - Math.sin(a) * 1.05 + Math.cos(a) * side, y: y + 0.45, z: z + Math.cos(a) * 1.05 + Math.sin(a) * side };
  dim.spawnParticle("minecraft:basic_flame_particle", at); dim.spawnParticle("minecraft:basic_smoke_particle", { ...at, y: y + 0.85 });
  if (system.currentTick % 80 < 20) FX.sound(dim, "block.furnace.lit", forge.location, { volume: 0.6 });
}
/** A few places around it each second: snow goes, ice turns to water. */
export function melt(forge) {
  const { x, y, z } = forge.location, dim = forge.dimension; let hiss = false;
  for (let i = 0; i < TRIES; i++) {
    const at = { x: Math.floor(x + (Math.random() * 2 - 1) * MELT), y: Math.floor(y) - 1 + Math.floor(Math.random() * 5), z: Math.floor(z + (Math.random() * 2 - 1) * MELT) };
    let b; try { b = dim.getBlock(at); } catch { continue; }
    const to = b && MELTS[b.typeId];
    if (!to) continue;
    try { b.setType(to); hiss = true; } catch { /* unloaded */ }
  }
  if (hiss) FX.sound(dim, "random.fizz", forge.location, { volume: 0.4 });
}
