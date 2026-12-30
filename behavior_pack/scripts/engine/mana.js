// Mana: current mana and the extra max mana from Mana Crystals (both saved as dynamic properties on the
// player, so they last between sessions) and seal multipliers.
import { bonusOf } from "./armor_sets.js";   // the Runecaster set: +20 max mana
import { MANA_PER_LEVEL, MAX_MANA } from "./config.js";
import { get } from "./registry.js";
import { levelOf } from "./classes.js";

const KEY = "mcrpg:mana";

// What a chain costs is worked out in runes.js (chainPrice).

const BONUS = "mcrpg:mana_bonus";
/** Max mana: 100, +5 per Mage level after the first, plus Mana Crystals the player has used, plus seal bonuses. */
export function maxMana(sealIds = [], player) {
  const lvl = player ? levelOf(player, "mage") : 1;
  return MAX_MANA + MANA_PER_LEVEL * (lvl - 1) + bonusMana(player) + (player ? bonusOf(player, "mage", "mana", 0) : 0) + sealIds.reduce((t, id) => t + (get(id)?.maxManaBonus ?? 0), 0);
}
/** Max mana gained from Mana Crystals. */
export function bonusMana(player) {
  try { const v = player?.getDynamicProperty(BONUS); return typeof v === "number" ? v : 0; } catch { return 0; }
}
/** Save the max mana gained from Mana Crystals. */
export function setBonusMana(player, v) { player.setDynamicProperty(BONUS, v); }
/** @param {import("@minecraft/server").Player} player */
export function getMana(player) {
  const v = player.getDynamicProperty(KEY);
  return typeof v === "number" ? v : MAX_MANA;
}
/** @param {import("@minecraft/server").Player} player */
export function setMana(player, value, max = MAX_MANA) {
  player.setDynamicProperty(KEY, Math.max(0, Math.min(max, value)));
}

/** Multiply a numeric seal field across all seals (e.g. manaCostMult, castPauseMult, overchargeMult). */
export function sealProduct(sealIds, field) {
  return sealIds.reduce((t, id) => t * (get(id)?.[field] ?? 1), 1);
}
