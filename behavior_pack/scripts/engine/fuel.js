// 0.72.0 Refined Amethyst: an amethyst shard from the furnace, and the fuel for rune machines. A vanilla item can't take our stack size or hold a script's number, so it's our own.
// An item that keeps its own number can't stack (a dynamic property needs an item that doesn't), so it's three items:
//   mcrpg:refined_amethyst         full. Stacks to 16, and has no bar.
//   mcrpg:refined_amethyst_used    one that a machine has drawn from: alone in its place, its bar shows what's left.
//   mcrpg:refined_amethyst_empty   the same with nothing left: the dull picture.
// A used one fills again by itself, four times faster near amethyst, in a chest too, and becomes a full one. How that's saved: charges.js.
import { ItemStack, system } from "@minecraft/server";
import { inventoryOf } from "./book.js";
import { FASTER, LOOK_EVERY, ms, read, saved, sourcesHere, write } from "./charges.js";
import { fill, inFront } from "./fx_rune.js";
import { newItem } from "./lore.js";
import { st } from "./state.js";

export const FULL = "mcrpg:refined_amethyst", USED = "mcrpg:refined_amethyst_used", EMPTY = "mcrpg:refined_amethyst_empty";
/** charges: the fuel in a full one; refill: seconds for one of them near amethyst. So 10 minutes for the whole crystal there, 40 anywhere else. */
export const FUEL = { charges: 100, refill: 6 };
const STEP = 5;   // it's written when this much came back, not every second: an item bobs in the hand when it's written

/** The used ones you carry: { i: place in the bag, stack, c: what's in it }. The head start near amethyst waits in the player's state, under the time the item was last written. */
function used(player) {
  const inv = inventoryOf(player), near = st(player).fuelNear ?? {}, out = [];
  for (let i = 0; i < (inv?.size ?? 0); i++) {
    const stack = inv.getItem(i);
    if (stack?.typeId === USED || stack?.typeId === EMPTY) out.push({ i, stack, c: Math.min(FUEL.charges, read(stack, FUEL) + (near[saved(stack)?.t] ?? 0)) });
  }
  return out;
}
/** Into the bag, onto the stack you have, or at your feet when it's full. */
export function give(player, stack) { const over = inventoryOf(player).addItem(stack); if (over) player.dimension.spawnItem(over, player.location); }
/** The crystal that holds this much. @param {number} c */
export function crystal(c, name) {
  const stack = newItem(c < 1 ? EMPTY : USED);
  write(stack, FUEL, c);
  if (name) stack.nameTag = name;
  return stack;
}
const chime = (player, id, pitch) => { try { player.playSound(id, { volume: 0.6, pitch }); } catch { /* left */ } };

/**
 * For machines without a slot of their own: take `amount` (100 is a whole crystal) from the crystals this player carries. True if it was there; false, and nothing changes, if not: then the machine stops.
 * It finishes the one that's in use before it opens a full one. Call it with 1 or more every few seconds, not a little every tick: each call writes an item.
 */
export function burn(player, amount) {
  const inv = inventoryOf(player), open = used(player).filter((k) => k.c >= amount).sort((a, b) => a.c - b.c)[0];
  if (open) {
    inv.setItem(open.i, crystal(open.c - amount, open.stack.nameTag));
    if (open.c - amount < 1) chime(player, "break.amethyst_cluster", 0.6);
    return true;
  }
  for (let i = 0; i < (inv?.size ?? 0); i++) {
    const stack = inv.getItem(i);
    if (stack?.typeId !== FULL || amount > FUEL.charges) continue;
    const opened = crystal(FUEL.charges - amount, stack.nameTag);
    if (stack.amount === 1) { inv.setItem(i, opened); return true; }
    stack.amount--; inv.setItem(i, stack); give(player, opened);
    return true;
  }
  return false;
}

/** All the fuel a player carries, in crystals that hold at least `least` (burn takes from one at a time). */
export function fuelOf(player, least = 1) {
  const inv = inventoryOf(player); let sum = used(player).reduce((n, k) => n + (k.c >= least ? k.c : 0), 0);
  for (let i = 0; i < (inv?.size ?? 0); i++) { const stack = inv.getItem(i); if (stack?.typeId === FULL) sum += FUEL.charges * stack.amount; }
  return sum;
}

// ---- for machines with a slot: place `i` of a container
/** What's in this crystal now, with what came back since it was written. -1 when it's no crystal. */
export const fuelIn = (stack) => (stack?.typeId === FULL ? FUEL.charges : stack?.typeId === USED || stack?.typeId === EMPTY ? Math.min(FUEL.charges, read(stack, FUEL)) : -1);
/** Take `amount` out of the crystal in the slot. */
export function burnSlot(box, i, amount) {
  const stack = box.getItem(i), c = fuelIn(stack);
  if (c < amount) return false;
  box.setItem(i, crystal(c - amount, stack.nameTag));
  return true;
}
/** Its bar follows what comes back by itself. */
export function tendSlot(box, i) {
  const stack = box.getItem(i), c = fuelIn(stack);
  if (c < 0 || stack.typeId === FULL) return;
  if (c < FUEL.charges) { if (Math.floor(c / STEP) > Math.floor(saved(stack).c / STEP)) box.setItem(i, crystal(c, stack.nameTag)); return; }
  const full = newItem(FULL); if (stack.nameTag) full.nameTag = stack.nameTag;
  box.setItem(i, full);
}
/** One crystal out of a player's bag with at least this much in it: the used one with the least, or else a full one. */
export function takeCrystal(player, least) {
  const inv = inventoryOf(player), open = used(player).filter((k) => k.c >= least).sort((a, b) => a.c - b.c)[0];
  if (open) { inv.setItem(open.i, undefined); return crystal(open.c, open.stack.nameTag); }
  for (let i = 0; i < (inv?.size ?? 0); i++) {
    const stack = inv.getItem(i);
    if (stack?.typeId !== FULL) continue;
    const one = stack.clone(); one.amount = 1;
    if (stack.amount > 1) { stack.amount--; inv.setItem(i, stack); } else inv.setItem(i, undefined);
    return one;
  }
  return undefined;
}

/** Every second (events/loops.js): the crystals you carry fill, and a full one goes back on the stack. */
export function tickFuel(player) {
  const s = st(player), list = used(player), now = system.currentTick;
  if (!list.length) { s.fuelNear = undefined; return; }
  if (now - (s.fuelLook ?? -999) >= LOOK_EVERY) { s.fuelLook = now; s.byAmethyst = sourcesHere(player, new Set(["crystal"])).size > 0; }
  const inv = inventoryOf(player), before = s.fuelNear ?? {}, near = {}; let came = false;
  for (const { i, stack, c } of list) {
    const own = saved(stack);
    if (c >= FUEL.charges) {
      const full = newItem(FULL);
      if (stack.nameTag) full.nameTag = stack.nameTag;
      inv.setItem(i, undefined); give(player, full); chime(player, "chime.amethyst_block", 1.2);
    } else if (Math.floor(c / STEP) > Math.floor(own.c / STEP) || own.t > Date.now()) { inv.setItem(i, crystal(c, stack.nameTag)); came = true; }   // or the device's clock was set back
    else near[own.t] = (before[own.t] ?? 0) + (s.byAmethyst ? (FASTER - 1) * 1000 / ms(FUEL) : 0);
  }
  if (came) fill(player.dimension, inFront(player), { seconds: 1, radius: 0.8 });   // a second of motes for every 5 that came back, not all the time
  s.fuelNear = near;
}
