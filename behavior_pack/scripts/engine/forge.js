// The Rune Forge (0.80.0, branch rune-machines): a furnace run by a Heat rune. Version A of John's six machines: "smelts faster and melts snow and ice around it".
// Nobody rides it and it has no screen. You use it:
//   with something it can smelt   it takes the whole stack (up to HOLDS items waiting)
//   with Refined Amethyst         the crystal goes in; the one that was in comes back to you
//   with an empty hand            what's done comes out
//   crouching, with anything      its screen opens: what's in it, what's done, its fuel, and buttons to put in and take out (John, Jan 1: "crouch L2 with any item in your hand, it opens the UI")
//   crouching, with an empty hand it drops: the forge and everything in it fall on the ground as items ("if you crouch L2 with a empty hand, it drops it")
// While it has fuel and something to smelt it works: one item every EVERY seconds (five times Minecraft's furnace), COST of the 100 in a crystal for each,
// its fire and Heat rune light (mcrpg:lit), and it melts snow and ice within MELT blocks. What it smelts into what: engine/smelts.js.
import { ItemStack, system } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";
import { EMPTY, FULL, USED, crystal, fuelIn, give } from "./fuel.js";
import * as FX from "./fx.js";
import { show } from "./forms.js";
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
function stacks(list) {
  const out = [];
  for (const [id, n] of list) for (let left = n; left > 0;) {
    let stack; try { stack = new ItemStack(id, 1); } catch { left = 0; continue; }
    stack.amount = Math.min(left, stack.maxAmount || 64); left -= stack.amount; out.push(stack);
  }
  return out;
}
const handOut = (player, list) => { for (const s of stacks(list)) give(player, s); };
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
  const held = heldOf(player).item;
  if (player.isSneaking) { if (held) openForge(player, forge); else dropForge(forge); return; }
  if (held && CRYSTALS.has(held.typeId)) { fuelUp(player, forge); return; }
  if (held && SMELTS[held.typeId]) { if (!putIn(player, forge)) refuse(player); return; }
  if (held || !takeDone(player, forge)) refuse(player);
}
const heldOf = (player) => { const inv = player.getComponent("minecraft:inventory").container, slot = player.selectedSlotIndex; return { inv, slot, item: inv.getItem(slot) }; };
/** The crystal in your hand goes in; the one that was in comes back. */
export function fuelUp(player, forge) {
  const { inv, slot, item: held } = heldOf(player); if (!held || !CRYSTALS.has(held.typeId)) return false;
  const s = stateOf(forge), one = held.clone(); one.amount = 1; const old = backCrystal(s);
  if (held.amount > 1) { held.amount--; inv.setItem(slot, held); } else inv.setItem(slot, undefined);
  s.c = fuelIn(one); save(forge, s); if (old) give(player, old);
  FX.sound(forge.dimension, "chime.amethyst_block", forge.location, { pitch: 1.2 }); return true;
}
/** As much of the stack in your hand as there's room for. */
export function putIn(player, forge) {
  const { inv, slot, item: held } = heldOf(player); if (!held || !SMELTS[held.typeId]) return false;
  const s = stateOf(forge), take = Math.min(HOLDS - count(s.in), held.amount);
  if (take <= 0) return false;
  add(s.in, held.typeId, take); save(forge, s);
  if (take < held.amount) { held.amount -= take; inv.setItem(slot, held); } else inv.setItem(slot, undefined);
  FX.sound(forge.dimension, "random.pop", forge.location, { pitch: 0.7 }); return true;
}
export function takeDone(player, forge) {
  const s = stateOf(forge); if (!s.out.length) return false;
  handOut(player, s.out); s.out = []; save(forge, s); FX.sound(forge.dimension, "random.orb", forge.location, { pitch: 0.8 }); return true;
}
export function takeWaiting(player, forge) {
  const s = stateOf(forge); if (!s.in.length) return false;
  handOut(player, s.in); s.in = []; s.t = 0; save(forge, s); FX.sound(forge.dimension, "random.pop", forge.location, { pitch: 0.8 }); return true;
}
export function takeCrystal(player, forge) {
  const s = stateOf(forge), c = backCrystal(s); if (!c) return false;
  s.c = -1; save(forge, s); give(player, c); FX.sound(forge.dimension, "chime.amethyst_block", forge.location, { pitch: 0.9 }); return true;
}
/** Crouching with an empty hand: the forge and everything in it fall on the ground where it stood. */
export function dropForge(forge) {
  const s = stateOf(forge), dim = forge.dimension, at = { ...forge.location, y: forge.location.y + 0.5 }, c = backCrystal(s);
  const all = [...stacks(s.out), ...stacks(s.in), ...(c ? [c] : []), new ItemStack(FORGE, 1)];
  FX.sound(dim, "random.pop", forge.location, { pitch: 0.8 }); forge.remove();
  for (const stack of all) try { dim.spawnItem(stack, at); } catch { /* unloaded */ }
}
const nameOf = (id) => id.replace(/^[a-z_]+:/, "").split("_").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
const listOf = (list) => list.map(([id, n]) => `${n} ${nameOf(id)}`).join(", ");
/** Crouching with anything in your hand: the forge's screen. Each button does what using it would, and reads the forge again when pressed. */
export async function openForge(player, forge) {
  const s = stateOf(forge), held = heldOf(player).item, rows = [];
  if (held && SMELTS[held.typeId] && count(s.in) < HOLDS) rows.push([`Put in ${held.amount} ${nameOf(held.typeId)}`, () => putIn(player, forge)]);
  if (held && CRYSTALS.has(held.typeId)) rows.push(["Put in the crystal you hold", () => fuelUp(player, forge)]);
  if (s.out.length) rows.push([`Take out what's done`, () => takeDone(player, forge)]);
  if (s.in.length) rows.push(["Take back what's waiting", () => takeWaiting(player, forge)]);
  if (s.c >= 0) rows.push(["Take out the crystal", () => takeCrystal(player, forge)]);
  rows.push(["Close", () => true]);
  const fuel = s.c < 0 ? "No crystal" : `${Math.round(s.c)} of 100 (${Math.floor(s.c / COST)} more items)`;
  const body = `§lFuel:§r ${fuel}\n§lWaiting:§r ${s.in.length ? listOf(s.in) : "nothing"}\n§lDone:§r ${s.out.length ? listOf(s.out) : "nothing"}`;
  const form = new ActionFormData().title("Rune Forge").body(body); for (const [text] of rows) form.button(text);
  const r = await show(player, form);
  if (r.canceled || !forge.isValid || !player.isValid) return;
  if (!rows[r.selection]?.[1]()) refuse(player);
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
  save(forge, s); melt(forge);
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
