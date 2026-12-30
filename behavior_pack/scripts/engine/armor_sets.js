// Runebound 0.17.0: class armour set bonuses. Wear all four pieces of a set and play its class to get the bonus
// (John approved the list on Dec 24). SET_BONUS holds every number (0.23.0): the code that applies a bonus reads it from
// here, and so do the item lore and the stats screen, so they can't disagree. Applied in: classes.js (Duelist, Bulwark,
// Berserker, Nightblade, Binder), events/bow.js arrowHit (Falconer), mana.js (Runecaster), api.js heal (Lightbearer), songs.js
// (Minstrel), summons.js boundCap (Binder) and necro.js (Gravecaller).
// 0.50.0: John's own five sets: content/spells/finisher.js (Knight), api.js taunt (Castle) and apply (Frost Warden), classes.js tickCalm
// (Atlas), events/melee.js rogueHit (Washi). A class can have several sets now.
import { EquipmentSlot } from "@minecraft/server";
const pct = (mult) => Math.round(Math.abs(mult - 1) * 100);
/** Each set: its class, its numbers, and the bonus in words (36 letters at most: one line on the stats screen). */
export const SET_BONUS = {
  duelist: { cls: "fighter", actions: 1, text: (b) => `+${b.actions} action` },
  bulwark: { cls: "vanguard", gain: 1.25, fade: 0.5, text: (b) => `${pct(b.gain)}% more Resolve, fades ${pct(b.fade)}% slower` },
  berserker: { cls: "barbarian", frenzy: 60, text: (b) => `Frenzy lasts ${b.frenzy / 20} seconds longer` },
  nightblade: { cls: "rogue", regen: 1.2, text: (b) => `Energy refills ${pct(b.regen)}% faster` },
  falconer: { cls: "ranger", arrows: 1.25, text: (b) => `arrow hits give ${pct(b.arrows)}% more Focus` },
  runecaster: { cls: "mage", mana: 20, text: (b) => `+${b.mana} max mana` },
  lightbearer: { cls: "cleric", heals: 1.15, text: (b) => `heals are ${pct(b.heals)}% stronger` },
  minstrel: { cls: "bard", drain: 0.8, text: (b) => `songs use ${pct(b.drain)}% less Inspiration` },
  binder: { cls: "summoner", mana: 20, text: (b) => `+${b.mana} max mana, ${b.mana} more for minions` },
  gravecaller: { cls: "necromancer", souls: 3, text: (b) => `${b.souls} souls for each death near you` },
  knight: { cls: "fighter", finisher: 1.25, text: (b) => `Finisher deals ${pct(b.finisher)}% more` },
  castle: { cls: "vanguard", weaken: true, text: () => "mobs you taunt get Weakness I" },
  frost_warden: { cls: "mage", frost: 1.2, slow: 40, text: (b) => `+${pct(b.frost)}% frost damage, slows ${b.slow / 20} s longer` },
  atlas: { cls: "ranger", calm: 200, text: (b) => `Speed I after ${b.calm / 20} s without a fight` },
  washi: { cls: "rogue", ambush: 2, text: (b) => `+${b.ambush} combo points on a hit from Vanish` },
};
/** "+20 max mana": a set's bonus in words. */
export const setBonusText = (set) => SET_BONUS[set]?.text(SET_BONUS[set]) ?? "";
export const SET_CLASS = Object.fromEntries(Object.entries(SET_BONUS).map(([set, b]) => [set, b.cls]));
/** "Frost Warden" for "frost_warden". */
export const setName = (set) => set.split("_").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
/** The set an armour piece belongs to ("runecaster", "frost_warden", "washi"), or undefined for anything else. */
export const armorSetOf = (typeId) => /^(?:mcrpg|origami):([a-z_]+)_(?:helmet|chestplate|leggings|boots)$/.exec(typeId ?? "")?.[1];
const SLOTS = [[EquipmentSlot.Head, "helmet"], [EquipmentSlot.Chest, "chestplate"], [EquipmentSlot.Legs, "leggings"], [EquipmentSlot.Feet, "boots"]];
/** The set the player wears all four pieces of, or undefined. */
export function wornSet(player) {
  let eq; try { eq = player?.getComponent("minecraft:equippable"); } catch { return undefined; }
  if (!eq) return undefined;
  let set;
  for (const [slot, piece] of SLOTS) {
    let id; try { id = eq.getEquipment(slot)?.typeId; } catch { return undefined; }
    const own = id?.endsWith(`_${piece}`) ? armorSetOf(id) : undefined;
    if (!SET_CLASS[own] || (set && set !== own)) return undefined;
    set = own;
  }
  return set;
}
/** How many pieces of a set the player wears, 0 to 4. */
export function piecesOf(player, set) {
  let eq; try { eq = player?.getComponent("minecraft:equippable"); } catch { return 0; }
  return SLOTS.filter(([slot, piece]) => { try { const id = eq?.getEquipment(slot)?.typeId; return !!id?.endsWith(`_${piece}`) && armorSetOf(id) === set; } catch { return false; } }).length;
}
/** The number a player's set gives their class, or `none` when they don't wear it: bonusOf(player, "mage", "mana", 0). */
export function bonusOf(player, classId, key, none) {
  const set = wornSet(player);
  return SET_CLASS[set] === classId ? SET_BONUS[set][key] ?? none : none;
}
/** Level I of an effect, unless they have a stronger or longer one already (a potion's, say): that one is left alone. */
export function topUp(e, effect, ticks, showParticles = false) {
  try {
    const has = e.getEffect(effect);
    if (has && (has.amplifier > 0 || has.duration < 0 || has.duration > ticks)) return;   // below 0: it never ends
    e.addEffect(effect, ticks, { amplifier: 0, showParticles });
  } catch { /* gone, or immune */ }
}
