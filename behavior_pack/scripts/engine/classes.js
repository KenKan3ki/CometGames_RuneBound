// Runebound: classes, their weapons and their resources, and each player's class data.
//
// Every class has one resource (the Mage's mana, the Fighter's actions...). They all run on one engine with
// settings per resource (RESOURCES below): max, where it starts, how it refills, what fills it, and how it
// fades out of combat. The active class's resource is the one skills spend and the HUD shows.
//
// Saved on the player (dynamic properties, so they last between sessions):
//   mcrpg:class    the active class id (unset until the player picks one)
//   mcrpg:prog     JSON { classId: { lvl, xp } }: each class keeps its own progress when you swap
//   mcrpg:res_<id> each class's current resource (the Mage's lives in mcrpg:mana, see mana.js)
//   mcrpg:started  true once the first-start screen has been answered
import { system } from "@minecraft/server";
import { RELICS, WANDS, isDagger, isInstrument, isSceptre, isScythe, isStaff, ownMelee } from "./config.js";
import { getMana, maxMana, setMana } from "./mana.js";
import { bonusOf, topUp } from "./armor_sets.js";
import { st } from "./state.js";
import { barGain, mealHealth, moreToBind, songGain, trickle } from "../food/meal_effect.js";   // 0.31.0: what a meal adds

/**
 * The ten classes from the design doc. ready = playable in this build; the rest show as "coming later".
 * weapon: the item kind that holds this class's skills (only that weapon takes them).
 * layer: colour of the bar on touch screens (1 blue, 2 gold, 3 green, 4 rose; see hud.js).
 */
export const CLASSES = [
  { id: "mage", name: "Mage", ready: true, res: "mana", weapon: "wand", weaponName: "Wand", layer: 1, caster: true,
    icon: "textures/items/mcrpg_wand", basic: "arcane_bolt", short: "Spells and elements, big mana pool",
    blurb: "Spells and elements. The biggest pool, steady regen. Max mana grows with Mage level." },
  { id: "fighter", name: "Fighter", ready: true, res: "actions", weapon: "sword", weaponName: "Sword", layer: 2,
    icon: "textures/items/iron_sword", basic: "lunge", short: "Sword combos, 4 actions",
    blurb: "Sword techniques and combos. 4 actions, one back every 3 seconds. Plain sword hits are free." },
  { id: "vanguard", name: "Vanguard", ready: true, res: "resolve", weapon: "mace", weaponName: "Hammer", layer: 3, icon: "textures/items/mcrpg_iron_hammer",
    basic: "engage_leap", short: "Tank: Resolve near mobs, +4 hearts",
    blurb: "A fast tank with a hammer (the mace works too). Resolve fills while mobs are close and faster when they hit you, and you have 4 extra hearts while you're a Vanguard." },
  { id: "barbarian", name: "Barbarian", ready: true, res: "rage", weapon: "axe", weaponName: "Axe", layer: 4, icon: "textures/items/iron_axe",
    basic: "leap_slam", short: "Rage from damage, then Frenzy",
    blurb: "Rage fills as you deal damage. Full rage: an 8 second Frenzy, stronger and faster, every skill free." },
  { id: "ranger", name: "Ranger", ready: true, res: "focus", weapon: "bow", weaponName: "Bow", layer: 3, icon: "textures/items/bow_standby",
    basic: "power_shot", short: "Overdrawn skill shots, Focus from hits",
    blurb: "Hold a full draw a second longer to fire a skill shot. Focus refills over time and from arrow hits, more for long shots. The crossbow is a side arm with one special bolt." },
  { id: "rogue", name: "Rogue", ready: true, res: "energy", weapon: "dagger", weaponName: "Dagger", layer: 2, icon: "textures/items/mcrpg_dagger",
    basic: "shadow_strike", short: "Energy, combo points, backstabs",
    blurb: "Fast energy. Dagger hits build combo points for finishers; hits from behind and from stealth hurt more." },
  { id: "cleric", name: "Cleric", ready: true, res: "faith", weapon: "sceptre", weaponName: "Sceptre", layer: 2, caster: true,
    icon: "textures/items/mcrpg_sceptre", basic: "smite", short: "Heals, shields, holy zones",
    blurb: "Heals, shields and holy zones. Faith fills as your heals land and your holy attacks hit, and holy attacks hurt undead twice as much." },
  { id: "bard", name: "Bard", ready: true, res: "inspiration", weapon: "instrument", weaponName: "Instrument", layer: 4, caster: true,
    icon: "textures/items/mcrpg_guitar", basic: "song_of_valor", short: "Songs that help everyone near",
    blurb: "Songs play on their own once you start them (two at a time) and help you and your party near you. Inspiration fills as anyone near you fights. Save up for a Finale." },
  { id: "summoner", name: "Summoner", ready: true, res: "bound", weapon: "staff", weaponName: "Staff", layer: 1, caster: true,
    icon: "textures/items/mcrpg_summoning_staff", basic: "summon_wolf", short: "Minions that fight for you",
    blurb: "Minions follow you, guard you and fight on their own. Each living minion binds part of your mana until it falls or you send it away (touch it with an empty hand). Crouch and tap one to switch their mode. Save up for a Stone Golem." },
  { id: "necromancer", name: "Necromancer", ready: true, res: "souls", weapon: "scythe", weaponName: "Scythe", layer: 3, caster: true,
    icon: "textures/items/mcrpg_scythe", basic: "soul_siphon", short: "Souls from kills raise the dead",
    blurb: "Every mob that dies near you gives you souls. Spend them to drain life, curse mobs and raise the dead you killed to fight for you. Crouch and tap a risen to switch their mode, or touch it with an empty hand to send it back. Save up for an Army of the Dead." },
];
export const CLASS = Object.fromEntries(CLASSES.map((c) => [c.id, c]));
export const READY = CLASSES.filter((c) => c.ready);

/**
 * Resource settings. Every field is optional:
 *   name, unit        what the HUD, the table and messages call it ("Mana", "action")
 *   max(player, lvl)  the most you can hold (fractions are fine; costs and the HUD use whole units)
 *   start             "full" or "empty" the first time a class is picked
 *   perSec            steady refill per second          perHit       gained per melee hit on a mob
 *   perDamageTaken    gained per health point lost       fadePerSec   lost per second out of combat
 *   fadeAfter         ticks after the last fight before it fades
 *   overcharge        true: health pays what's missing (the Mage), else the skill just doesn't fire
 *   near              { perSec, blocks }: gained per second while a hostile mob is that close
 *   perDamageDealt    gained per health point of damage you deal to a mob   onFull  what happens when it fills
 * Mana, actions and rage are used in this build; the rest are first guesses for the classes still to come.
 */
export const RESOURCES = {
  mana: { name: "Mana", unit: "mana", start: "full", perSec: 5, overcharge: true },
  actions: { name: "Actions", unit: "action", start: "full", perSec: 1 / 3,
    max: (p, lvl) => 4 + (lvl >= 5 ? 1 : 0) + (lvl >= 10 ? 1 : 0) + bonusOf(p, "fighter", "actions", 0) },   // +1 from the Duelist set (max 7)
  // Vanguard: 7.5 resolve per health point a mob or player takes from you (15 a heart), and 3 a second while a hostile mob is within 5 blocks (loops.js
  // tickNear). Fades after 10 s out of a fight. 0.64.0, John: "being hit gives more and you passively regen some when being close". Easy to change: these three.
  resolve: { name: "Resolve", unit: "resolve", start: "empty", max: () => 100, perDamageTaken: 7.5, near: { perSec: 3, blocks: 5 }, fadePerSec: 4, fadeAfter: 200 },
  // Barbarian (phase 5): 1.5 rage per health point of damage you deal, fades after 6 s out of a fight. Full: Frenzy.
  rage: { name: "Rage", unit: "rage", start: "empty", max: () => 100, perDamageDealt: 1.5, fadePerSec: 5, fadeAfter: 120,
    onFull: "frenzy" },
  // Ranger (phase 5): refills over time and from your arrows hitting mobs, more for long shots (events/bow.js arrowHit).
  focus: { name: "Focus", unit: "focus", start: "full", max: () => 80, perSec: 3, perArrowHit: 4, perLongShot: 1 / 4, longShotMax: 6 },
  // Rogue (phase 5): a small pool that refills fast; combo points (below) are the second resource.
  energy: { name: "Energy", unit: "energy", start: "full", max: () => 60, perSec: 10 },
  // Cleric (phase 5): a slow regen, plus 1 per health point your heals and shields restore and 0.8 per point of
  // holy damage (api.js heal/shield/hurt). Starts full so the first Smite works.
  faith: { name: "Faith", unit: "faith", start: "full", max: () => 100, perSec: 1.5, perHeal: 1, perHolyDamage: 0.8 },
  // Bard (phase 5): 1 per health point of damage any player within 12 blocks deals (you included), a slow regen.
  // Songs drain it while they play (engine/songs.js).
  inspiration: { name: "Inspiration", unit: "inspiration", start: "full", max: () => 100, perSec: 0.5, perNearbyDamage: 1, nearby: 12 },
  // Summoner (phase 5): each living minion binds part of the 100 (engine/summons.js keeps st(player).boundLocked).
  bound: { name: "Mana", unit: "mana", start: "full", max: (p) => 100 + bonusOf(p, "summoner", "mana", 0) + (st(p).overbind ? 40 : 0) + moreToBind(p) - (st(p).boundLocked ?? 0), perSec: 4 },   // +20 from the Binder set
  // Necromancer (0.13.0): 2 per mob that dies within 16 blocks, 1 for a kill by your risen farther away, 3 more when a
  // mob you cursed dies (engine/necro.js onMobDeath), and a slow trickle so you're never stuck at zero.
  souls: { name: "Souls", unit: "soul", start: "empty", max: () => 20, perSec: 0.2 },
};

const CLASS_KEY = "mcrpg:class", PROG_KEY = "mcrpg:prog", STARTED_KEY = "mcrpg:started";
const resKey = (id) => `mcrpg:res_${id}`;
const prop = (p, k) => { try { return p.getDynamicProperty(k); } catch { return undefined; } };

/** The player's active class id, or undefined before they pick one. */
export function classOf(player) {
  const v = prop(player, CLASS_KEY);
  return typeof v === "string" && CLASS[v]?.ready ? v : undefined;
}
/** Has the player answered the first-start screen? */
export const hasStarted = (player) => prop(player, STARTED_KEY) === true;
export const markStarted = (player) => player.setDynamicProperty(STARTED_KEY, true);

/** Every class's saved progress: { id: { lvl, xp } }. */
export function progressOf(player) {
  try { return JSON.parse(String(prop(player, PROG_KEY) ?? "{}")) ?? {}; } catch { return {}; }
}
/** One class's level (1 until it levels up; Levels and XP come in phase 3). */
export const levelOf = (player, id = classOf(player)) => Math.max(1, progressOf(player)[id]?.lvl ?? 1);

/** Make `id` the active class. Each class keeps its own level, XP and resource, so swapping loses nothing. */
export function setClass(player, id) {
  if (!CLASS[id]?.ready) return false;
  const prog = progressOf(player);
  const fresh = !prog[id];
  prog[id] ??= { lvl: 1, xp: 0 };
  player.setDynamicProperty(PROG_KEY, JSON.stringify(prog));
  player.setDynamicProperty(CLASS_KEY, id);
  if (fresh) setRes(player, id, RESOURCES[CLASS[id].res].start === "empty" ? 0 : resMax(player, id), resMax(player, id));
  return true;
}

/** The class whose skills this held item takes (wand -> Mage, sword -> Fighter...), or undefined. */
export function weaponClassOf(typeId) {
  const t = typeId ?? "";
  if (WANDS[t]) return "mage";
  if (RELICS[t]) return CLASSES.find((c) => c.weapon === RELICS[t].tool)?.id;
  if (ownMelee(t)) return CLASSES.find((c) => c.weapon === ownMelee(t))?.id;
  if (t.endsWith("_sword")) return "fighter";
  if (t === "minecraft:mace") return "vanguard";
  if (isDagger(t)) return "rogue";
  if (isSceptre(t)) return "cleric";
  if (isInstrument(t)) return "bard";
  if (isStaff(t)) return "summoner";
  if (isScythe(t)) return "necromancer";
  if (t.endsWith("_axe") && !t.endsWith("_pickaxe")) return "barbarian";
  if (t === "minecraft:bow" || t === "minecraft:crossbow") return "ranger";
  return undefined;
}
/** Does this held item take skills in this build? (Only the ready classes' weapons do.) */
export const isClassWeapon = (typeId) => !!CLASS[weaponClassOf(typeId)]?.ready;
export const isCasterWeapon = (typeId) => !!CLASS[weaponClassOf(typeId)]?.caster && isClassWeapon(typeId);
/** Does this weapon get the Hold trigger? The casters' weapons, and (0.55.0) our hammers, sabres, great axes and daggers, and (0.57.0) the relic melee weapons. The bow has Overdraw. */
export const canHold = (typeId) => isCasterWeapon(typeId) || !!ownMelee(typeId) || isDagger(typeId) || (!!RELICS[typeId] && !RELICS[typeId].noHold);

/** "mana", "rage" and the like have no plural; "action", "soul" do. */
const UNCOUNTED = new Set(["mana", "resolve", "rage", "focus", "energy", "faith", "inspiration"]);
export const unitName = (unit, n = 2) => (n === 1 || UNCOUNTED.has(unit) ? unit : `${unit}s`);

/** The resource settings of a class. */
export const resOf = (id) => RESOURCES[CLASS[id]?.res] ?? RESOURCES.mana;

/** A class's max resource. seals: seal ids in effect (they can change max mana). */
export function resMax(player, id = classOf(player), seals = st(player).seals ?? []) {
  if (!id) return 0;
  if (CLASS[id].res === "mana") return maxMana(seals, player);
  const r = resOf(id);
  return r.max ? r.max(player, levelOf(player, id)) : 100;
}
/** A class's current resource (may hold a fraction while it refills). */
export function getRes(player, id = classOf(player)) {
  if (!id) return 0;
  if (CLASS[id].res === "mana") return getMana(player);
  const v = prop(player, resKey(id));
  return typeof v === "number" ? v : resOf(id).start === "empty" ? 0 : resMax(player, id);
}
/** Set a class's resource, kept between 0 and its max. */
export function setRes(player, id, value, max = resMax(player, id)) {
  if (!id) return;
  if (CLASS[id].res === "mana") return setMana(player, value, max);
  player.setDynamicProperty(resKey(id), Math.max(0, Math.min(max, value)));
}
/** Add to (or take from) the active class's resource. */
export function gainRes(player, amount, id = classOf(player)) {
  if (!id || !amount) return;
  setRes(player, id, getRes(player, id) + amount);
}

/**
 * Fighter: a rune never costs an action, it makes the actions a technique used come back slower (cast.js adds to s.slow, in
 * actions: Lunge with Empower uses 1 and adds 0.5, so it's back in 4.5 seconds). Quicken takes away from it: twice as fast.
 */
function refillWithRunes(s, gain, full) {
  if (full) { s.slow = 0; return gain; }
  const owe = s.slow ?? 0;
  if (owe > 0) { const pay = Math.min(owe, gain); s.slow = owe - pay; return gain - pay; }
  if (owe < 0) { const bonus = Math.min(-owe, gain); s.slow = owe + bonus; return gain + bonus; }
  return gain;
}

/** Called every second for each player (events/loops.js): refill and fade the active class's resource. */
export function tickResource(player, seals, regenMult = 1) {
  const id = classOf(player);
  if (!id) return;
  const r = resOf(id), s = st(player), max = resMax(player, id, seals);
  let v = getRes(player, id);
  if (inFrenzy(player)) {   // the bar drains over the Frenzy, then stays empty
    setRes(player, id, Math.max(0, max * (s.frenzyUntil - system.currentTick) / (s.frenzyLen ?? FRENZY_TICKS)), max);
    return;
  }
  if (r.perSec) {
    let gain = r.perSec * regenMult * trickle(player, id) * (id === "rogue" ? bonusOf(player, "rogue", "regen", 1) : 1) * songGain(player);   // Nightblade set; Song of Focus
    if (id === "fighter") gain = refillWithRunes(s, gain, v >= max - 1e-6);
    v += gain;
  }
  if (r.fadePerSec && system.currentTick - (s.lastCombat ?? -99999) > (r.fadeAfter ?? 100))
    v -= r.fadePerSec * (id === "vanguard" ? bonusOf(player, "vanguard", "fade", 1) : 1);   // Bulwark set
  setRes(player, id, v, max);
}

// ---- Barbarian Frenzy: when Rage fills, 8 seconds of Strength I and Speed I, melee hits heal half a heart,
// every skill costs nothing; Rage drains to empty over it and doesn't fill again until it ends.
export const FRENZY_TICKS = 160;
export const inFrenzy = (player) => (st(player).frenzyUntil ?? 0) > system.currentTick;
export function startFrenzy(player) {
  const s = st(player);
  s.frenzyLen = FRENZY_TICKS + bonusOf(player, "barbarian", "frenzy", 0);   // the Berserker set: 3 seconds longer
  s.frenzyUntil = system.currentTick + s.frenzyLen;
  for (const [name, amp] of [["strength", 0], ["speed", 0]]) {
    try { player.addEffect(name, s.frenzyLen, { amplifier: amp, showParticles: false }); } catch { /* ignore */ }
  }
  try { player.playSound("mob.ravager.roar", { volume: 0.8, pitch: 1.1 }); } catch { /* ignore */ }
  try { player.dimension.spawnParticle("minecraft:critical_hit_emitter", { ...player.location, y: player.location.y + 1 }); } catch { /* ignore */ }
  notifyFrenzy?.(player);
}
/** Endless Fury: `ticks` more of the Frenzy you're in. */
export function moreFrenzy(player, ticks) {
  if (!inFrenzy(player)) return;
  const s = st(player);
  s.frenzyUntil += ticks; s.frenzyLen = (s.frenzyLen ?? FRENZY_TICKS) + ticks;
  for (const name of ["strength", "speed"]) { try { player.addEffect(name, s.frenzyUntil - system.currentTick, { amplifier: 0, showParticles: false }); } catch { /* ignore */ } }
}
let notifyFrenzy;
/** events/damage.js gives the message function (kept out of here so this file has no UI imports). */
export const setFrenzyNotice = (fn) => { notifyFrenzy = fn; };

// ---- Extra hearts (Health Boost, hidden): 4 while you're a Vanguard, 2 from a plate meal (0.31.0), 6 with both. Taunted mobs are at the end of
// this file. Called every second from events/loops.js, and when you eat.
const BOOST_KEY = "mcrpg:vg_boost";   // the level we gave (true: from before 0.31.0, the Vanguard's)
export function tickPassives(player) {
  const want = ((classOf(player) === "vanguard" ? 8 : 0) + mealHealth(player)) / 4, mark = prop(player, BOOST_KEY), gave = mark === true ? 2 : Number(mark ?? 0);
  if (!want && !gave) return;
  let fx; try { fx = player.getEffect("health_boost"); } catch { /* ignore */ }
  const has = fx ? fx.amplifier + 1 : 0, ours = has > 0 && has === gave;
  try {
    if (ours && has > want) {   // fewer hearts than before: the effect has to end first, and that must not cost health the player still has room for
      const h = player.getComponent("minecraft:health"), hp = h?.currentValue;
      player.removeEffect("health_boost");
      if (want) player.addEffect("health_boost", 600, { amplifier: want - 1, showParticles: false });
      if (hp > 0) h.setCurrentValue(Math.min(hp, h.effectiveMax));
    } else if (want && (has < want || (ours && fx.duration < 200))) player.addEffect("health_boost", 600, { amplifier: want - 1, showParticles: false });
  } catch { /* ignore */ }
  if (gave !== want || mark === true) player.setDynamicProperty(BOOST_KEY, want || undefined);
}
/** The Atlas set, called every second: Speed I once a Ranger hasn't fought for 10 seconds. Given a moment at a time, so it's gone about 2 seconds
 * after a fight starts or a piece comes off. */
export function tickCalm(player) {
  const calm = classOf(player) === "ranger" ? bonusOf(player, "ranger", "calm", 0) : 0;
  if (calm && system.currentTick - (st(player).lastCombat ?? -99999) >= calm) topUp(player, "speed", 50);
}
// ---- Rogue combo points: +1 per dagger hit on a mob (and from some skills), up to 5; finishers spend them all.
// They fade after 10 s out of a fight.
export const MAX_COMBO = 5;
export function comboPoints(player) {
  const s = st(player);
  if (system.currentTick - (s.lastCombat ?? -99999) > 200) s.cp = 0;
  return s.cp ?? 0;
}
export function addCombo(player, n = 1) {
  const s = st(player), before = comboPoints(player);
  s.cp = Math.min(MAX_COMBO, before + n);
  s.lastCombat = system.currentTick;
  return s.cp;
}
export function spendCombo(player) { const n = comboPoints(player); st(player).cp = 0; return n; }
/** "◆◆◆◇◇" for messages. */
export const comboText = (n) => `§e${"◆".repeat(n)}§8${"◇".repeat(MAX_COMBO - n)}`;

const taunted = new Map();   // mob id -> until
/** Mark a mob as taunted by a Vanguard for `ticks`. */
export function taunt(e, ticks = 200) {
  if (!e?.id) return;
  taunted.set(e.id, system.currentTick + ticks);
  if (taunted.size > 200) for (const [id, until] of taunted) if (until < system.currentTick) taunted.delete(id);
}
export const isTaunted = (e) => (taunted.get(e?.id) ?? 0) > system.currentTick;

/** You hurt a mob for `damage` health points (melee, skills, arrows). Classes that fill on damage dealt gain here. */
export function onDealDamage(player, damage) {
  const id = classOf(player);
  if (!id) return 0;
  const r = resOf(id), s = st(player);
  s.lastCombat = system.currentTick;
  if (!r.perDamageDealt || inFrenzy(player)) return 0;
  fill(player, id, r.perDamageDealt * damage * barGain(player));
  return r.perDamageDealt * damage * barGain(player);
}
/** Add to the bar, and start what a full one starts. */
function fill(player, id, n) {
  const max = resMax(player, id), before = getRes(player, id);
  setRes(player, id, before + n, max);
  if (resOf(id).onFull === "frenzy" && before < max && getRes(player, id) >= max - 1e-6) startFrenzy(player);
}
/** A share of a whole bar, for any class (Conductor and Rhythm). Not in Frenzy: the bar only drains then. */
export function fillShare(player, share) {
  const id = classOf(player);
  if (id && !inFrenzy(player)) fill(player, id, share * resMax(player, id));
}
/** Melee hit on a mob: classes that fill on hits gain here. */
export function onHitMob(player) {
  const id = classOf(player);
  st(player).lastCombat = system.currentTick;
  if (id && resOf(id).perHit) gainRes(player, resOf(id).perHit, id);
}
/** Resolve you gain, with what adds to it: a bowl meal, the Bulwark set, Oath. (Only the Vanguard's bar fills this way.) */
export function gainResolve(player, n) { gainRes(player, n * barGain(player) * bonusOf(player, "vanguard", "gain", 1) * ((st(player).oath ?? 0) > system.currentTick ? 2 : 1), "vanguard"); }
/** Took damage from a mob or player. */
export function onHurtBy(player, damage) {
  const id = classOf(player);
  const s = st(player), now = system.currentTick;
  s.lastCombat = now;
  s.taken = (s.taken ?? []).filter((t) => now - t.at <= 100);   // the last 5 seconds of damage (Payback rune)
  s.taken.push({ at: now, n: damage });
  if (id && resOf(id).perDamageTaken) gainResolve(player, resOf(id).perDamageTaken * damage);
}
