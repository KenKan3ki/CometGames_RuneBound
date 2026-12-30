// The side skills: Farming, Mining, Woodcutting, Fishing, Butchering, Cooking and Scribing. They belong to the player, not to a
// class, go up to level 30 and have no gates. Doing the thing gives XP; each level makes you a little better at it, and levels
// 10, 20 and 30 bring a perk. This file holds the levels and the list; what a skill does is in its own file.
//
//   gain(player, "mining", 6)          XP (nothing in creative). One message a second, however many ores you broke
//   levelOf(player, "mining")          1 to 30
//   has(player, "vein")                the perk, by its id below
//   lucky(player, "mining")            true as often as the level says: 1% a level
//
// Saved on the player: mcrpg:side { mining: { lvl, xp } }.
import { system } from "@minecraft/server";
import { notify } from "../engine/notify.js";
import { SIDE_SKILLS } from "../engine/stats.js";
import { sideGain } from "../food/meal_effect.js";

export const MAX = 30;
/** XP from level L to the next: half of what a class level costs. Level 10 takes 1,185 in all, level 30 17,255. */
export const needFor = (lvl) => 20 * lvl + lvl * lvl;

/**
 * each: what every level gives (n = the level), short: the same for the stats screen. perks: [id, name, short text for the stats screen, what the level-up message says].
 * xp: what gives XP and a picture for it, for the stats screen. A skill shows once its file is in (READY).
 */
export const SKILLS = {
  farming: { name: "Farming", each: (n) => `${n}% chance of one extra crop`, short: (n) => `${n}% extra crops`, xp: [["Ripe crop", "4 XP", "items/wheat"], ["New crops", "6 XP", "items/mcrpg_tomato"]],
    perks: [["replant", "Replant", "Right-click ripe plants", "Right-click a ripe plant to pick it and plant it again."],
      ["green_thumb", "Green Thumb", "Crops near you grow faster", "Crops within 6 blocks of you sometimes grow a stage by themselves."],
      ["wide_harvest", "Wide Harvest", "Replant works 3 x 3", "Replant now works on 3 x 3 plants at once."]] },
  mining: { name: "Mining", each: (n) => `${n}% chance that an ore drops double`, short: (n) => `${n}% double ore`, xp: [["Coal, copper", "3 XP", "items/coal"], ["Iron, lapis", "6 XP", "items/iron_ingot"], ["Gold", "8 XP", "items/gold_ingot"], ["Diamond", "25 XP", "items/diamond"], ["Emerald", "25 XP", "items/emerald"], ["Debris", "50 XP", "items/netherite_scrap"]],
    perks: [["rhythm", "Rhythm", "An ore gives Haste, 6 sec", "Breaking an ore gives you Haste for 6 seconds."],
      ["vein", "Vein", "Crouch: the whole vein", "Crouch while you mine an ore to break the whole vein, up to 16 ores."],
      ["deep_miner", "Deep Miner", "Haste below height 0", "You have Haste all the time below height 0."]] },
  woodcutting: { name: "Woodcutting", each: (n) => `${n}% chance that a log drops double`, short: (n) => `${n}% double logs`, xp: [["Log", "4 XP", "blocks/log_oak"], ["Nether stem", "6 XP", "blocks/huge_fungus/crimson_log_side"]],
    perks: [["timber", "Timber", "Crouch: the whole tree", "Crouch while you cut a tree with an axe, and up to 32 logs above fall with it."],
      ["clean_forest", "Clean Forest", "The leaves fall too", "Timber takes the tree's leaves too, with their saplings and apples."],
      ["forester", "Forester", "128 logs, new sapling", "Timber takes up to 128 logs and plants a new sapling."]] },
  fishing: { name: "Fishing", each: (n) => `${n}% chance of a second fish`, short: (n) => `${n}% second fish`, xp: [["Fish", "25 XP", "items/fish_raw"], ["Junk", "10 XP", "items/bowl"], ["Treasure", "60 XP", "items/name_tag"]],
    perks: [["sea_finds", "Sea Finds", "1 in 5: more from the sea", "One catch in 5 also brings an ink sac, a prismarine shard or a nautilus shell."],
      ["bottle", "Message in a Bottle", "1 in 25: a Worn Scroll", "One catch in 25 also brings a Worn Scroll."],
      ["angler", "Master Angler", "Junk turns into fish", "Junk you catch turns into a fish."]] },
  butchering: { name: "Butchering", each: (n) => `${n}% chance of one extra piece`, short: (n) => `${n}% extra piece`, xp: [["Big animal", "40 XP", "items/beef_raw"], ["Small animal", "12 XP", "items/chicken_raw"]],
    perks: [["clean_cut", "Clean Cut", "Big animals: 2 chops", "Big animals take 2 chops instead of 4."],
      ["nose_to_tail", "Nose to Tail", "1 leather, a second bone", "Every carcass also gives 1 leather and a second bone."],
      ["prime_cut", "Prime Cut", "The best cut comes twice", "The best cut of a big animal always comes twice."]] },
  cooking: { name: "Cooking", each: (n) => `Meal effects last ${n}% longer`, short: (n) => `Meals ${n}% longer`, xp: [["Level 1 meals", "20 XP", "items/mcrpg_cheese_sandwich"], ["Level 10 meals", "40 XP", "items/mcrpg_beef_stew"], ["Level 20 meals", "80 XP", "items/mcrpg_sunday_roast"]],
    perks: [["big_batch", "Big Batch", "Make up to 4 at once", "The Kitchen Counter makes up to 4 of a meal at once."],
      ["nothing_wasted", "Nothing Wasted", "1 in 4: an item is saved", "One time in 4, one ingredient isn't used."],
      ["second_helping", "Second Helping", "Two meal effects at once", "Two different meal effects can last at the same time."]] },
  scribing: { name: "Scribing", each: (n) => `${n}% chance that a copy comes twice`, short: (n) => `${n}% double copies`, xp: [["Worn Scroll", "250 XP", "items/mcrpg_worn_scroll"], ["Scroll copy", "80 XP", "items/mcrpg_parchment"], ["Rune", "50 XP", "items/mcrpg_empower"]],
    perks: [["rune_writer", "Rune Writer", "Runes with no amethyst", "Write runes at the Scribing Desk, with no amethyst shard."],
      ["rewrite", "Rewrite", "Turn a scroll into another", "Turn a scroll you don't need into another one you know, for 1 ink sac."],
      ["master_scribe", "Master Scribe", "3 scrolls: a Worn Scroll", "Three spare scrolls and a glow ink sac make a Worn Scroll."]] },
};
const PERK_LEVEL = [10, 20, 30];
const PERK = Object.fromEntries(Object.entries(SKILLS).flatMap(([id, s]) => s.perks.map(([p], k) => [p, { skill: id, level: PERK_LEVEL[k] }])));

const KEY = "mcrpg:side";
const cache = new Map();   // player id -> { mining: { lvl, xp } }
function load(player) {
  let all = cache.get(player.id);
  if (!all) {
    try { all = JSON.parse(String(player.getDynamicProperty(KEY) ?? "{}")); } catch { all = {}; }
    cache.set(player.id, all);
  }
  return all;
}
/** Forget a player who left (their progress is on the player). */
export const forgetSide = (playerId) => { cache.delete(playerId); banks.delete(playerId); };

/** @returns {{ lvl: number, xp: number }} */
export function progress(player, id) {
  const p = load(player)[id];
  return { lvl: Math.min(MAX, Math.max(1, p?.lvl ?? 1)), xp: Math.max(0, p?.xp ?? 0) };
}
export const levelOf = (player, id) => progress(player, id).lvl;
export const share = (player, id) => { const p = progress(player, id); return p.lvl >= MAX ? 1 : Math.min(1, p.xp / needFor(p.lvl)); };
export const perkLevel = (perk) => PERK[perk].level;
/** Does the player have this perk? */
export const has = (player, perk) => levelOf(player, PERK[perk].skill) >= PERK[perk].level;
/** One roll of the skill's chance: 1% a level. */
export const lucky = (player, id) => Math.random() * 100 < levelOf(player, id);
export const creative = (player) => { try { return /creative|spectator/i.test(String(player.getGameMode())); } catch { return false; } };

const banks = new Map();   // player id -> { mining: XP waiting to be told }
/** Give XP. Returns what was added. */
export function gain(player, id, amount) {
  if (!(amount > 0) || !player?.isValid || !SKILLS[id] || creative(player)) return 0;
  const p = progress(player, id), before = p.lvl;
  if (p.lvl >= MAX) return 0;
  amount *= sideGain(player);   // a sweet meal
  p.xp += amount;
  while (p.lvl < MAX && p.xp >= needFor(p.lvl)) { p.xp -= needFor(p.lvl); p.lvl++; }
  if (p.lvl >= MAX) p.xp = 0;
  const all = load(player);
  all[id] = p;
  try { player.setDynamicProperty(KEY, JSON.stringify(all)); } catch { /* left */ }
  for (let l = before + 1; l <= p.lvl; l++) levelUp(player, id, l);
  if (p.lvl === before) {
    const b = banks.get(player.id) ?? {};
    b[id] = (b[id] ?? 0) + amount;
    banks.set(player.id, b);
  }
  return amount;
}
function levelUp(player, id, lvl) {
  const s = SKILLS[id], perk = s.perks[PERK_LEVEL.indexOf(lvl)];
  player.sendMessage(`§a${s.name} level ${lvl}!§r ${s.each(lvl)}.${perk ? ` §eNew: ${perk[1]}.§r ${perk[3]}` : ""}`);
  notify(player, `§a${s.name} level ${lvl}!`);
  try { player.playSound("random.levelup", { pitch: perk ? 1 : 1.5, volume: perk ? 1 : 0.6 }); } catch { /* left */ }
  delete banks.get(player.id)?.[id];
}
/** Once a second: tell the XP gained since the last time, a line for each skill. */
export function tellSide(player) {
  const b = banks.get(player.id);
  if (!b) return;
  banks.delete(player.id);
  for (const [id, n] of Object.entries(b)) notify(player, `§a+${Math.round(n)} XP §7${SKILLS[id].name} level ${levelOf(player, id)}`);
}

/** Put a skill on the stats screen. Its file calls this, so a skill that isn't built yet doesn't show. */
export function ready(id) {
  if (SIDE_SKILLS.some((x) => x.id === id)) return;
  const order = Object.keys(SKILLS);
  SIDE_SKILLS.push({ id, name: SKILLS[id].name, icon: `textures/items/mcrpg_skill_${id}`, level: (p) => levelOf(p, id), share: (p) => share(p, id),
    note: (p) => SKILLS[id].each(levelOf(p, id)), page: (p) => page(p, id) });
  SIDE_SKILLS.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
}
/** What the stats screen's left page says about a skill: the line under its name, small rows and the three perks. */
function page(player, id) {
  const s = SKILLS[id], p = progress(player, id);
  return {
    sub: `Level ${p.lvl}${p.lvl >= MAX ? " · highest" : ` · ${Math.floor(p.xp)}/${needFor(p.lvl)}`}\n${s.short(p.lvl)}`,
    xp: s.xp.map(([name, value, icon]) => ({ name, value, icon: `textures/${icon}` })),
    perks: s.perks.map(([, name, short], k) => ({ name, short, level: PERK_LEVEL[k], open: p.lvl >= PERK_LEVEL[k] })),
  };
}
export const now = () => system.currentTick;
