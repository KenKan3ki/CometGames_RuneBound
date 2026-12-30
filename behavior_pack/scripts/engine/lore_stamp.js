// Keeps the lore (lore.js) on every item of this add-on that a player carries or wears. Crafted, picked up and looted items
// come without it, and an update can change the numbers, so main.js runs this twice a second. An item is only written when
// its lines differ, which is once per item.
//
// Items with different lore don't stack, so a new scroll starts its own stack: once it has its lore it's added to the
// stack you already had. Stacks you split yourself are left alone.
import { EquipmentSlot, system } from "@minecraft/server";
import { inventoryOf } from "./book.js";
import { loreOfStack } from "./gear.js";
import { st } from "./state.js";

const WORN = [EquipmentSlot.Head, EquipmentSlot.Chest, EquipmentSlot.Legs, EquipmentSlot.Feet, EquipmentSlot.Offhand];
const OWN = /^(mcrpg|origami):/;
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

/** Lines the game hands back differently from how they were written: without this, such an item would be rewritten forever. */
const echo = new Map();
/** Write the right lore on this stack. Returns true if it changed. */
function refresh(stack) {
  if (!OWN.test(stack?.typeId ?? "")) return false;
  const want = loreOfStack(stack);
  const now = stack.getLore(), key = want.join("\n");
  if (same(now, want) || (echo.has(key) && same(now, echo.get(key)))) return false;
  stack.setLore(want);
  const got = stack.getLore();
  if (!same(got, want)) echo.set(key, got);
  return true;
}

/** Move a freshly written stack onto the others of its kind; returns what doesn't fit (undefined when all of it does). */
function merge(inv, slot, stack) {
  for (let i = 0; i < inv.size && stack.maxAmount > 1; i++) {
    const other = i === slot ? undefined : inv.getItem(i);
    if (other?.typeId !== stack.typeId || other.amount >= other.maxAmount || !same(other.getLore(), stack.getLore())) continue;
    const n = Math.min(stack.amount, other.maxAmount - other.amount), left = stack.amount - n;
    other.amount += n;
    inv.setItem(i, other);
    if (!left) return undefined;
    stack.amount = left;
  }
  return stack;
}

/** @param {import("@minecraft/server").Player} player */
export function stampLore(player) {
  const s = st(player);
  // rewriting the held item would interrupt a channel or a bow draw (10 seconds at most, in case its end is never seen)
  if ([s.hold, s.draw, s.xload].some((x) => x && system.currentTick - x.start < 200)) return;
  const inv = inventoryOf(player);
  for (let i = 0; i < (inv?.size ?? 0); i++) {
    const stack = inv.getItem(i);
    if (refresh(stack)) inv.setItem(i, merge(inv, i, stack));
  }
  const worn = player.getComponent("minecraft:equippable");
  for (const slot of WORN) {
    const stack = worn?.getEquipment(slot);
    if (refresh(stack)) worn.setEquipment(slot, stack);
  }
}
