// Small things every part of the script asks about a player.
import { EquipmentSlot } from "@minecraft/server";
import { inventoryOf } from "./book.js";

/** @returns {e is import("@minecraft/server").Player} */
export const isPlayer = (e) => e?.typeId === "minecraft:player";

/** May they change the world by hand? Not in adventure or spectator mode. */
export const mayBuild = (player) => { try { return !/adventure|spectator/i.test(String(player.getGameMode())); } catch { return false; } };

/** The id of the item in their hand, or undefined. */
export function heldType(player) {
  try { return player.getComponent("minecraft:equippable")?.getEquipment(EquipmentSlot.Mainhand)?.typeId; } catch { return undefined; }
}

/** Use up one of the item in their hand. Returns false (and takes nothing) if it isn't `typeId`. */
export function takeHeld(player, typeId) {
  const inv = inventoryOf(player), slot = player.selectedSlotIndex, stack = inv?.getItem(slot);
  if (stack?.typeId !== typeId) return false;
  if (stack.amount > 1) { stack.amount--; inv.setItem(slot, stack); } else inv.setItem(slot, undefined);
  return true;
}
