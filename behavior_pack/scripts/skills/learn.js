// Learn, then copy (John, Dec 25). A skill is learned once and stays in the Grimoire; scrolls of it are written at the
// Scribing Desk (desk.js). Learned by reaching its class level, by studying a Worn Scroll (worn.js), or by right-clicking
// any scroll of it. Scrolls on weapons and in bags work as before, learned or not.
//
// Saved on the player: mcrpg:learned, a list of skill ids.
import { equippedGear } from "../engine/gear.js";
import { carriedItems, giveItem } from "../engine/book.js";
import { CLASS, classOf, levelOf, progressOf } from "../engine/classes.js";
import { notify } from "../engine/notify.js";
import { refuse } from "../engine/refuse.js";
import { renamed } from "../engine/config.js";
import { all, get, idOfType } from "../engine/registry.js";
import { FOUND } from "../engine/summon_loot.js";

/** Skills that no level teaches: a Worn Scroll turns into one of these. Every other skill is taught at its class level.
 *  The rule they were picked by: from level 9 on every second one of a class, and all above level 30. Move an id in or out
 *  freely; players keep what they learned. The Summoner's four loot scrolls (summon_loot.js) are found in their own places. */
const WORN = new Set([
  // fighter
  "heavy_landing", "guard_stance", "adrenaline", "crescent_wave", "parry",
  "iron_will", "blade_dance", "executioners_cut", "battle_focus", "thousand_cuts",
  "sky_rush", "unbroken", "last_word", "sword_wall",
  // cleric
  "soft_light", "lasting_light", "last_rites", "lifelink", "judgement",
  "cleansing_wave", "martyr", "halo", "pillars_of_dawn", "resurrection",
  "avenging_light", "divine_shield", "heavens_gate", "beacon_of_hope",
  // mage
  "fireball", "static_step", "arcane_shield", "mana_tap", "blizzard", "phase_step",
  "tornado", "arcane_barrage", "spell_mirror", "elemental_surge", "lava_fissure",
  "comet_shower", "void_rift", "elemental_storm", "frozen_tomb",
  // necromancer
  "feast", "dark_command", "soul_swap", "bone_storm", "withering_field",
  "soul_chain", "spirit_walk", "doom", "consume_the_dead", "soul_barrage",
  "plague_wind", "reapers_due", "night_of_the_dead", "bone_wall",
  // ranger
  "eagle_eye", "smoke_arrow", "call_hawk", "venom_tips", "camouflage", "pack_hunt",
  "heartseeker", "explosive_bolt", "suppressing_fire", "hunting_ground", "sky_volley",
  "one_shot", "bear_trap", "wild_hunt",
  // bard
  "song_of_tides", "power_chord", "metronome", "song_of_thorns", "dissonance",
  "swan_song", "sonic_boom", "puppet_dance", "song_frost", "crescendo",
  "anthem_of_heroes", "wall_of_sound", "requiem", "symphony",
  // summoner
  "swap_places", "mend_pack", "sacrifice", "twin_spirits", "pack_howl", "last_guardian", "overbind", "convergence",
  "summon_raven", "summon_manta", "summon_mammoth", "summon_dragon",   // 0.48.0
  // barbarian
  "pain_into_power", "bone_crack", "ground_rip", "cyclone_axe", "trophy_roar",
  "undying_rage", "felling_blow", "seismic_jump", "open_wounds", "warpath", "axe_storm",
  "blood_oath", "split_the_earth", "endless_fury", "rockslide",
  // vanguard
  "iron_skin", "retaliate", "shieldbreaker", "bodyguard", "magnet_slam",
  "oath", "earthbind", "vengeful_roar", "stampede", "guardians_vow",
  "titans_grip", "colossus", "mountainfall", "stone_bastion",
  // rogue
  "cat_landing", "pickpocket", "fresh_trail", "shadow_chain", "smoke_screen",
  "toxic_bloom", "marked_for_death", "knife_rain", "ghost_step", "razor_bloom", "assassinate",
  "twin_shadow", "perfect_poison", "night_falls",
]);
export const isWorn = (def) => WORN.has(def.id);
/** Does reaching its level teach this skill? */
export const isTaught = (def) => def.type === "spell" && !WORN.has(def.id) && !FOUND[def.id];
export const WHERE_WORN = "a Worn Scroll, from chests in structures, bosses, witches and evokers";
/** How to learn a skill, for its page in the Grimoire. */
export const howToLearn = (def) => (FOUND[def.id] ? FOUND[def.id] : WORN.has(def.id) ? `Study ${WHERE_WORN}.` : `Reach ${def.cls ? `${CLASS[def.cls].name} level ${Math.max(1, def.level ?? 1)}` : `level ${def.level} in any class`}.`);

const KEY = "mcrpg:learned";
const cache = new Map();   // player id -> Set
function load(player) {
  let set = cache.get(player.id);
  if (set) return set;
  let raw; try { raw = player.getDynamicProperty(KEY); } catch { /* left */ }
  if (raw === undefined) return undefined;
  try { set = new Set(JSON.parse(String(raw), renamed)); } catch { set = new Set(); }
  cache.set(player.id, set);
  return set;
}
function save(player, set) {
  cache.set(player.id, set);
  try { player.setDynamicProperty(KEY, JSON.stringify([...set])); } catch { /* left */ }
}
export const forgetLearned = (playerId) => { cache.delete(playerId); };

const isSkill = (id) => get(id)?.type === "spell";
/** Classes this player has played: the active one and any with XP. */
const played = (player) => new Set([...Object.keys(progressOf(player)), classOf(player)].filter((id) => CLASS[id]));

/** The skills a player knows. A world from before 0.30 starts with every skill up to each class's level, everything the
 *  Grimoire had found, and everything on the player. */
export function learned(player) {
  const have = load(player);
  if (have) return have;
  const set = new Set(), mine = played(player);
  for (const d of all()) if (d.type === "spell" && (d.cls ? [d.cls] : [...mine]).some((c) => mine.has(c) && (d.level ?? 1) <= levelOf(player, c))) set.add(d.id);
  try { for (const id of JSON.parse(String(player.getDynamicProperty("mcrpg:found") ?? "[]"))) if (isSkill(id)) set.add(id); } catch { /* none */ }
  for (const id of carriedItems(player).keys()) if (isSkill(id)) set.add(id);
  for (const g of equippedGear(player)) for (const list of Object.values(g.data.binds)) for (const id of list) if (id && isSkill(id)) set.add(id);
  save(player, set);
  return set;
}
export const knows = (player, id) => learned(player).has(id);
/** Learn a skill. False if they knew it. */
export function learn(player, id) {
  const set = learned(player);
  if (set.has(id) || !isSkill(id)) return false;
  set.add(id);
  save(player, set);
  return true;
}

/** Teach every skill that levels teach up to this class's level: learned, with one scroll of each. Returns the new ones. */
export function teach(player, cls, lvl = levelOf(player, cls)) {
  const now = all().filter((d) => (d.cls ?? cls) === cls && isTaught(d) && (d.level ?? 1) <= lvl && learn(player, d.id));
  for (const d of now) giveItem(player, d.id);
  return now;
}
/** When a player joins: skills added to the add-on since, for levels they already have. */
export function catchUp(player) {
  learned(player);
  const now = [...played(player)].flatMap((cls) => teach(player, cls));
  if (!now.length) return;
  const names = now.slice(0, 6).map((d) => d.name).join(", ");
  player.sendMessage(`§d${now.length === 1 ? "A new skill" : `${now.length} new skills`} for your levels:§r ${names}${now.length > 6 ? ` and ${now.length - 6} more` : ""}. A scroll of each is in your bag.`);
}

/** Right-click with a scroll in hand: learn it and keep the scroll. True if it was a scroll. */
export function studyScroll(player, typeId) {
  const id = idOfType(typeId), def = id && get(id);
  if (def?.type !== "spell") return false;
  if (!learn(player, id)) { refuse(player); return true; }
  const lvl = levelOf(player, def.cls), need = def.level ?? 1;
  player.sendMessage(`§dYou learned ${def.name}!§r You keep the scroll, and you can write more at a §eScribing Desk§r.${lvl < need ? ` Casting it needs ${CLASS[def.cls ?? classOf(player)]?.name ?? "class"} level ${need}.` : ""}`);
  celebrate(player, def);
  return true;
}
export function celebrate(player, def) {
  notify(player, `§dLearned: ${def.name}`);
  try { player.playSound("random.levelup", { pitch: 1.3 }); player.playSound("item.book.page_turn"); player.dimension.spawnParticle("minecraft:totem_particle", player.location); } catch { /* left */ }
}

