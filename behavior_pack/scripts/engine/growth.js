// How hard skills hit as you level up (John, Dec 31: "why is a lvl 50 spell still doing 2 damage", then "make them grow faster and high level
// scrolls get a higher start"). A skill's own file holds what it does up to level 10. Two things multiply that:
//   GROW    8% for each level after 10: 4.2 times at level 50, about what your summons and risen grow by (helper_growth.js)
//   START   a higher start for high level scrolls, so that they beat the ones you learned earlier
// Only damage to mobs grows. Other players take what a skill did before. Healing, shields and what fills your bar don't grow: your health and your
// bar don't either, so what comes back from damage (Leech, Faith, Rage, Inspiration...) is counted without it.
import { levelOf } from "./classes.js";
import { MAX_LEVEL } from "./levels.js";

export const GROW_FROM = 10, GROW = 0.08;
/** @type {Record<string, number>} skill id -> how many times as hard it hits as the numbers in its file */
export const START = {
  felling_blow: 1.25,
  seismic_jump: 1.4,
  axe_storm: 1.6,
  split_the_earth: 1.6,
  endless_fury: 1.25,
  blade_dance: 1.2,
  executioners_cut: 1.5,
  sword_wall: 1.3,
  sky_rush: 2,
  last_word: 2.2,
  stampede: 2,
  titans_grip: 2,
  mountainfall: 1.8,
  heartseeker: 2.5,
  explosive_bolt: 2,
  one_shot: 3,
  sky_volley: 2,
  wild_hunt: 1.5,
  knife_rain: 1.4,
  razor_bloom: 1.5,
  assassinate: 1.4,
  perfect_poison: 1.5,
  night_falls: 2.4,
  cleansing_wave: 2,
  pillars_of_dawn: 2.5,
  sonic_boom: 2.5,
  song_frost: 2,
  crescendo: 1.5,
  requiem: 3,
  doom: 1.6,
  soul_barrage: 1.75,
  plague_wind: 2.5,
  reapers_due: 2.5,
  frozen_tomb: 2.5,
  arcane_barrage: 1.75,
  lava_fissure: 2,
  comet_shower: 1.8,
  void_rift: 2.5,
  elemental_storm: 2.5,
};
export const grownAt = (level) => 1 + GROW * Math.max(0, Math.min(MAX_LEVEL, level) - GROW_FROM);
/** How many times as hard as in its file this skill hits at a level of its class. */
export const timesAt = (def, level) => (START[def?.id] ?? 1) * grownAt(level);
export const timesOf = (player, def) => timesAt(def, levelOf(player, def?.cls));
