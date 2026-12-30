// The add-on's items in a player's bag: counting, taking and giving scrolls, runes and seals.
import { newItem } from "./lore.js";
import { idOfType, typeIdOf } from "./registry.js";

/** @param {import("@minecraft/server").Player} player */
export const inventoryOf = (player) => player.getComponent("minecraft:inventory")?.container;

/** Counts of every scroll/rune/seal item the player carries: Map<id, amount>. */
/** @param {import("@minecraft/server").Player} player */
export function carriedItems(player) {
  const c = inventoryOf(player), m = new Map();
  if (!c) return m;
  for (let i = 0; i < c.size; i++) {
    const s = c.getItem(i), id = idOfType(s?.typeId);
    if (id) m.set(id, (m.get(id) ?? 0) + s.amount);
  }
  return m;
}

/** Remove one item of this id from the inventory. */
/** @param {import("@minecraft/server").Player} player */
export function takeItem(player, id) {
  const c = inventoryOf(player), type = typeIdOf(id);
  for (let i = 0; i < c.size; i++) {
    const s = c.getItem(i);
    if (s?.typeId !== type) continue;
    if (s.amount > 1) { s.amount -= 1; c.setItem(i, s); } else c.setItem(i, undefined);
    return true;
  }
  return false;
}

/** Give one item of this id; drops it at the player's feet if the inventory is full. Returns true if dropped. */
/** @param {import("@minecraft/server").Player} player */
export function giveItem(player, id) {
  const left = inventoryOf(player).addItem(newItem(typeIdOf(id)));
  if (left) { player.dimension.spawnItem(left, player.location); return true; }
  return false;
}
