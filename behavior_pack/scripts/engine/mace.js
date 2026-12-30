// 0.64.0: the mace's own enchantments on our hammers, the Bone Maul and the Dawnhammer (John: "the vanguards hammer can have the same enchants as a mace").
// Minecraft has no enchanting setting for the mace that an add-on can use (Microsoft's list for minecraft:enchantable, and EnchantmentSlot in the script API,
// both stop at sword, axe, spear...), so the hammers take a sword's at the enchanting table, and these three come from their books:
// hold the book and tap an anvil, and the first hammer in your hotbar that can take it gets it. The level is saved with the hammer's scrolls
// (gear.js `mace`), and what it does is here and in events/melee.js.
import { system } from "@minecraft/server";
import { MACE_ENCHANTS, maceText, takesMace } from "./config.js";
import { inventoryOf } from "./book.js";
import { gearAt, gearName, partOf, readGear, writeGear } from "./gear.js";
import { takeHealth } from "./hits.js";
import { notify } from "./notify.js";

const HOTBAR = 9;
const bare = (id) => id.replace("minecraft:", "");
const enchants = (stack) => { try { return stack.getComponent("minecraft:enchantable")?.getEnchantments() ?? []; } catch { return []; } };
/** Density and Breach don't go together, nor with what the game keeps off a mace that has them.
 *  shortcut: the anvil's own screen doesn't know them, so a Sharpness book still goes on after Density; when the game gets a slot for the mace, use that. */
const RIVALS = ["density", "breach", "sharpness", "smite", "bane_of_arthropods"];

/** The levels on the hammer in hand: { density: 3 }, or {}. */
export const maceOn = (player) => gearAt(player, "hand")?.data.mace ?? {};

/** What a hammer would have with this book's enchantments on it, or undefined if it takes none of them. taken: the ones it took. */
export function withBook(book, hammer) {
  const mace = { ...readGear(hammer, "hand").mace }, has = [...enchants(hammer).map((e) => bare(e.type.id)), ...Object.keys(mace)], taken = [];
  for (const e of enchants(book)) {
    const id = bare(e.type.id), most = MACE_ENCHANTS[id]?.most, old = mace[id] ?? 0;
    if (!most || (RIVALS.includes(id) && has.some((x) => x !== id && RIVALS.includes(x)))) continue;
    const level = Math.min(most, old === e.level ? old + 1 : Math.max(old, e.level));   // two of a level make the next one, as at an anvil
    if (level === old) continue;
    mace[id] = level; has.push(id); taken.push(e);
  }
  return taken.length ? { mace, taken } : undefined;
}
/** A book from the hand onto a hammer in the hotbar: { slot, hammer, book, ... }, or undefined. */
function plan(player) {
  const inv = inventoryOf(player), book = inv?.getItem(player.selectedSlotIndex);
  if (book?.typeId !== "minecraft:enchanted_book") return undefined;
  for (let slot = 0; slot < HOTBAR; slot++) {
    const hammer = inv.getItem(slot), fits = hammer && takesMace(hammer.typeId) && partOf(hammer) === "hand" && withBook(book, hammer);
    if (fits) return { inv, slot, hammer, book, ...fits };
  }
  return undefined;
}
/** Using an anvil (events/interact.js, before the game opens it). Without such a book and a hammer that takes it, the anvil opens as always. */
export function onAnvil(ev) {
  if (ev.itemStack?.typeId !== "minecraft:enchanted_book" || !/^minecraft:(chipped_|damaged_)?anvil$/.test(ev.block.typeId) || !plan(ev.player)) return;
  ev.cancel = true;
  if (ev.isFirstEvent !== false) system.run(() => { if (ev.player.isValid) putOn(ev.player, ev.block); });
}
export function putOn(player, block) {
  const p = plan(player);
  if (!p) return false;
  writeGear(p.hammer, { ...readGear(p.hammer, "hand"), mace: p.mace });
  p.inv.setItem(p.slot, p.hammer);
  // what the hammer didn't take stays on the book
  for (const e of p.taken) p.book.getComponent("minecraft:enchantable").removeEnchantment(e.type);
  p.inv.setItem(player.selectedSlotIndex, enchants(p.book).length ? p.book : undefined);
  try { block.dimension.playSound("random.anvil_use", block.location); } catch { /* no sound */ }
  notify(player, `§b${p.taken.map((e) => maceText(bare(e.type.id), p.mace[bare(e.type.id)])).join(", ")}§7: on your ${gearName(p.hammer)}`);
  return true;
}
/** Breach: a swing gets back what the mob's armor took, 15% of the hit for each level at most. Bedrock's armor: 4% for each point, 80% at most. */
export function breachHurt(player, mob, damage) {
  const level = maceOn(player).breach;
  if (!level || !mob?.isValid) return;
  let armor = 0; try { armor = mob.getComponent("minecraft:equippable")?.totalArmor ?? 0; } catch { return; }
  const stopped = Math.min(0.8, armor * 0.04), back = Math.min(stopped, level * MACE_ENCHANTS.breach.armor);
  if (back > 0) takeHealth(mob, damage / (1 - stopped) * back, { quiet: true, cause: "entityAttack", damagingEntity: player });
}
