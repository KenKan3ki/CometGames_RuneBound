// Runebound Necromancer (0.13.0): Souls and the risen dead.
// Souls (classes.js RESOURCES.souls, max 20, start empty, a slow trickle): every mob that dies within SOUL_RANGE of a
// Necromancer gives them 2; a kill by their own undead farther away gives 1; a mob that dies while they cursed it
// gives 3 more; a hit on a boss 1, at most one a second. Gaining souls in a fight is the Necromancer's class job (XP).
// Risen (mcrpg:risen_..., 13 kinds, made by tools/make_risen.py): undead helpers raised from mobs the Necromancer killed;
// formOf() below says which mob comes back as what. What they kill is their Necromancer's kill (creditOf). They fight on their own for RISEN_LIFE seconds (the entity's own timer), MAX_RISEN at a time
// (the oldest crumbles first). Kept as a list on the player like the Summoner's minions, and sent away on a class swap.
// Everything here runs on events (a death, a hit, a cast) and on the once-a-second loop in events/loops.js.
import { isBoss, isHelper } from "./config.js";
import { bonusOf } from "./armor_sets.js";   // the Gravecaller set: 3 souls per death nearby
import { system, world } from "@minecraft/server";
import { classOf, gainRes, levelOf } from "./classes.js";
import { st } from "./state.js";
import { notify } from "./notify.js";
import { hostile, jobXp } from "./levels.js";
import { HELPER_DMG, takeHealth } from "./hits.js";
import { bodyOf } from "./helper_aim.js";
import { growHelpers, stageOf, startHealth, stronger } from "./helper_growth.js";
import { LIFEBOND } from "./summons.js";
import { eager, enlist } from "./orders.js";
import { mayHit } from "./party.js";

export const RISEN = {
  "mcrpg:risen_zombie":           { name: "Risen Zombie" },
  "mcrpg:risen_skeleton":         { name: "Risen Skeleton" },
  // 0.20.0 (John: "add more necromancer mobs like the spider, the creeper ... and the mobs variants too like the husk")
  "mcrpg:risen_husk":             { name: "Risen Husk" },
  "mcrpg:risen_drowned":          { name: "Risen Drowned" },
  "mcrpg:risen_zombie_villager":  { name: "Risen Zombie Villager" },
  "mcrpg:risen_zombified_piglin": { name: "Risen Zombified Piglin" },
  "mcrpg:risen_stray":            { name: "Risen Stray" },
  "mcrpg:risen_bogged":           { name: "Risen Bogged" },
  "mcrpg:risen_parched":          { name: "Risen Parched" },
  "mcrpg:risen_wither_skeleton":  { name: "Risen Wither Skeleton" },
  "mcrpg:risen_spider":           { name: "Risen Spider" },
  "mcrpg:risen_cave_spider":      { name: "Risen Cave Spider" },
  "mcrpg:risen_creeper":          { name: "Risen Creeper" },
};
/** What a dead mob comes back as. Anything that isn't here comes back as a Risen Zombie. */
const FORMS = {
  "minecraft:husk": "husk", "minecraft:drowned": "drowned",
  "minecraft:zombie_villager": "zombie_villager", "minecraft:zombie_villager_v2": "zombie_villager",
  "minecraft:villager": "zombie_villager", "minecraft:villager_v2": "zombie_villager",
  "minecraft:zombie_pigman": "zombified_piglin", "minecraft:piglin": "zombified_piglin", "minecraft:piglin_brute": "zombified_piglin",
  "minecraft:skeleton": "skeleton", "minecraft:stray": "stray", "minecraft:bogged": "bogged", "minecraft:parched": "parched",
  "minecraft:wither_skeleton": "wither_skeleton",
  "minecraft:spider": "spider", "mcrpg:dunelatch": "spider", "minecraft:cave_spider": "cave_spider",
  "minecraft:creeper": "creeper",
};
export const RISEN_FAMILY = "mcrpg_risen";
export const RISEN_LIFE = 60;
export const SOUL_RANGE = 16;
const OWNER_KEY = "mcrpg:owner";
const LIST_KEY = "mcrpg:risen";        // on the player: JSON [[entity id, type id], ...], oldest first
const DEATH_TICKS = 600;               // Raise Dead and Army of the Dead look back 30 seconds
const REMEMBER_TICKS = 1200;           // and Night of the Dead a minute
export const maxRisen = (player) => 3 + (levelOf(player, "necromancer") >= 10 ? 1 : 0);
export const isRisen = (e) => !!RISEN[e?.typeId];
const isPlayer = (e) => e?.typeId === "minecraft:player";

// ---- risen list ----
const readList = (player) => {
  try { const v = player.getDynamicProperty(LIST_KEY); return typeof v === "string" ? JSON.parse(v) : []; } catch { return []; }
};
const writeList = (player, list) => { try { player.setDynamicProperty(LIST_KEY, JSON.stringify(list.map((m) => [m.id, m.type]))); } catch { /* left */ } };
const entityOf = (id) => { try { const e = world.getEntity(id); return e?.isValid ? e : undefined; } catch { return undefined; } };

/** The player's living risen, oldest first: [{ id, type, entity }]. */
export function risenOf(player) {
  const list = readList(player), alive = [];
  for (const [id, type] of list) { const entity = entityOf(id); if (entity && RISEN[type]) alive.push({ id, type, entity }); }
  if (alive.length !== list.length) writeList(player, alive);
  return alive;
}
const ownerIds = new Map();   // entity id -> player id, for a risen that is gone when its last hit is counted (the creeper)
/** Owner of a risen (an online player), or undefined. */
export function ownerOfRisen(e) {
  let id; try { id = e.getDynamicProperty(OWNER_KEY); } catch { id = ownerIds.get(e?.id); }
  return id ? world.getAllPlayers().find((p) => p.id === id) : undefined;
}
/** A risen crumbles: a puff of soul fire, then gone. */
export function crumble(m, quiet = false) {
  const e = m.entity ?? entityOf(m.id);
  if (!e?.isValid) return;
  try {
    const l = e.location;
    if (!quiet) for (let k = 0; k < 8; k++) e.dimension.spawnParticle("minecraft:soul_particle", { x: l.x + Math.random() - 0.5, y: l.y + 0.3 + Math.random() * 1.5, z: l.z + Math.random() - 0.5 });
    e.remove();
  } catch { /* gone */ }
}
/** Send one risen back to the ground (engine/send_away.js). Returns how many are left. */
export function release(player, id) {
  const list = risenOf(player), m = list.find((r) => r.id === id);
  if (m) crumble(m);
  const left = list.filter((r) => r.id !== id);
  writeList(player, left);
  return left.length;
}
/** Which risen a dead mob comes back as (FORMS above). */
export const formOf = (typeId = "") => `mcrpg:risen_${FORMS[typeId] ?? "zombie"}`;

/** 0.28.0 Raise Champion: a risen that takes two places. */
const CHAMPION = "mcrpg:champion";
/** 0.44.0 Night of the Dead: a risen that takes no place. */
const EXTRA = "mcrpg:extra";
const places = (e) => { try { return e.getDynamicProperty(EXTRA) ? 0 : e.getDynamicProperty(CHAMPION) ? 2 : 1; } catch { return 1; } };
export const placesTaken = (list) => list.reduce((n, m) => n + places(m.entity), 0);
/** Raise one risen at `at`. Crumbles the oldest first if the player already has as many as they may. */
export function raise(player, type, at, dim = player.dimension, runes = {}) {
  const list = risenOf(player), need = runes.extra ? 0 : runes.champion ? 2 : 1;
  while (need && placesTaken(list) + need > maxRisen(player)) {
    const i = list.findIndex((m) => places(m.entity));
    if (i < 0) break;
    crumble(list.splice(i, 1)[0]);
  }
  let e;
  try { e = dim.spawnEntity(type, at); } catch { return undefined; }
  try { e.getComponent("minecraft:tameable")?.tame(player); } catch { /* the entity's own group still follows */ }
  // 0.20.0: make sure the follow/fight behaviour is on even if tame() didn't fire the tame event (twice is harmless; as in summons.js)
  try { e.triggerEvent("mcrpg:bound"); } catch { /* old entity */ }
  if (ownerIds.size > 200) ownerIds.delete(ownerIds.keys().next().value);
  ownerIds.set(e.id, player.id);
  try { e.setDynamicProperty(OWNER_KEY, player.id); } catch { /* old entity */ }
  try { e.nameTag = ""; } catch { /* ignore */ }
  if (runes.extra) { try { e.setDynamicProperty(EXTRA, true); } catch { /* old entity */ } }
  if (runes.eager) eager(e);
  enlist(player, e);   // 0.43.0: the mode your summons are in (orders.js)
  if (runes.dmg && runes.dmg !== 1) { try { e.setDynamicProperty(HELPER_DMG, runes.dmg); } catch { /* old entity */ } }
  if (runes.lifebond) { try { e.setDynamicProperty(LIFEBOND, true); } catch { /* old entity */ } }
  // a champion is bigger and has double the health (entity event, tools/risen_champion.py) and deals double the damage
  if (runes.champion) { try { e.setDynamicProperty(CHAMPION, true); e.setDynamicProperty(HELPER_DMG, 2 * (runes.dmg ?? 1)); e.triggerEvent(CHAMPION); } catch { /* old entity */ } }
  startHealth(player, e, runes.champion ? { times: 2 } : {}, runes.hp ?? 1);
  // Lasting (rune): the body's own timer ends it at 60 s, so just before that a fresh one takes its place for 30 s more
  if (runes.lasting) system.runTimeout(() => {
    if (!e.isValid || !player.isValid || !risenOf(player).some((r) => r.id === e.id)) return;
    let loc, hp; try { loc = { ...e.location }; hp = e.getComponent("minecraft:health")?.currentValue; } catch { return; }
    crumble({ id: e.id, entity: e }, true);
    const next = raise(player, type, loc, e.dimension ?? dim, { ...runes, lasting: false, hp: 1 });
    if (!next) return;
    system.runTimeout(() => { try { if (hp && next.isValid) next.getComponent("minecraft:health").setCurrentValue(hp); } catch { /* gone */ } }, 2);
    crumbleIn(player, next, 600);
  }, (RISEN_LIFE - 2) * 20);
  list.push({ id: e.id, type, entity: e });
  writeList(player, list);
  return e;
}
/** Send a risen back after `ticks`. */
export function crumbleIn(player, e, ticks) {
  system.runTimeout(() => { if (!e.isValid) return; crumble({ id: e.id, entity: e }); if (player.isValid) risenOf(player); }, ticks);
}
export function crumbleAll(player) { for (const m of risenOf(player)) crumble(m); writeList(player, []); }

// ---- deaths: who killed what, where ----
const deaths = [];   // { id, typeId, dim, loc, tick, killer (player id), used }
/** The player who should get credit for this kill: the player, or the owner of the risen that struck it. */
export function creditOf(source) {
  const d = source?.damagingEntity;
  if (isPlayer(d)) return d;
  if (isRisen(d)) return ownerOfRisen(d);
  return undefined;
}
/** Souls for a mob that dies near a Necromancer (the Gravecaller set gives more: armor_sets.js). */
export const SOULS_PER_DEATH = 2;
/** ...and for one that dies cursed. A Curse as a sub gives half (api.js). */
export const CURSE_SOULS = 3;
/** In a boss fight nothing dies around you (John, Dec 31: "do 2 and 3"): hits on the boss, yours or your risen's, give this many, at most once every BOSS_REST ticks. */
export const BOSS_SOULS = 1, BOSS_REST = 20;
function bossSouls(p, mob) {
  const s = st(p), now = system.currentTick;
  if (!(isBoss(mob.typeId) || mob.typeId === "mcrpg:strawjack") || now - (s.bossSoul ?? -99) < BOSS_REST) return;
  s.bossSoul = now;
  gainRes(p, BOSS_SOULS, "necromancer");
  soulTrail(p, mob.location, mob.dimension);
}
/** A mob died (events/life.js entityDie): remember it, and give souls to the Necromancers near it. */
export function onMobDeath(dead, source) {
  if (!dead || isPlayer(dead) || isHelper(dead.typeId)) return;
  const now = system.currentTick;
  let loc, dimId;
  try { loc = { ...dead.location }; dimId = dead.dimension.id; } catch { return; }
  const credit = creditOf(source);
  while (deaths.length && (now - deaths[0].tick > REMEMBER_TICKS || deaths.length > 80)) deaths.shift();
  deaths.push({ id: dead.id, typeId: dead.typeId, dim: dimId, loc, tick: now, killer: credit?.id, used: false });
  const curser = curses.get(dead.id); curses.delete(dead.id);
  for (const p of world.getAllPlayers()) {
    if (classOf(p) !== "necromancer") continue;
    let near = false;
    try { near = p.dimension.id === dimId && dist(p.location, loc) <= SOUL_RANGE; } catch { continue; }
    let n = near ? bonusOf(p, "necromancer", "souls", SOULS_PER_DEATH) : (credit?.id === p.id && isRisen(source?.damagingEntity) ? 1 : 0);
    if (curser && curser.by === p.id && curser.until >= now) n += curser.souls;
    if (!n) continue;
    gainRes(p, n, "necromancer");
    st(p).lastCombat = now;
    if (hostile(dead)) jobXp(p, n * 0.5);   // the class job: souls collected in a fight
    soulTrail(p, loc, dead.dimension);
  }
}
/** A few soul particles drifting from the body to the Necromancer. */
function soulTrail(p, from, dim) {
  try {
    const to = p.location, steps = 5;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      system.runTimeout(() => { try { dim.spawnParticle("minecraft:soul_particle", { x: from.x + (to.x - from.x) * t, y: from.y + 1 + (to.y - from.y) * t, z: from.z + (to.z - from.z) * t }); } catch { /* gone */ } }, k * 2);
    }
  } catch { /* ignore */ }
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
/** The last mob this player (or their risen) killed in the last 10 seconds, within `range` blocks, not raised yet. */
export function lastKillOf(player, range = 16, ticks = 200) {
  const now = system.currentTick;
  for (let i = deaths.length - 1; i >= 0; i--) {
    const d = deaths[i];
    if (d.used || d.killer !== player.id || now - d.tick > ticks || d.dim !== player.dimension.id) continue;
    if (dist(d.loc, player.location) <= range) return d;
  }
  return undefined;
}
/** Mobs that died within `range` blocks in the last 30 seconds and were not raised yet, newest first. */
export function deathsNear(player, range = 16, ticks = DEATH_TICKS) {
  const now = system.currentTick;
  return deaths.filter((d) => !d.used && now - d.tick <= ticks && d.dim === player.dimension.id && dist(d.loc, player.location) <= range).reverse();
}
export const useDeath = (d) => { d.used = true; };
export const _deaths = deaths;   // for the tests

// ---- Curse: 50% more damage from the Necromancer and their risen; dying cursed gives 3 souls ----
const curses = new Map();   // mob id -> { by: player id, until: tick, souls: what it pays }
export function curse(mob, player, ticks, souls = CURSE_SOULS) {
  const mine = cursedBy(mob) === player.id ? curses.get(mob.id) : undefined;   // a weaker curse of yours on top takes nothing away
  curses.set(mob.id, { by: player.id, until: Math.max(system.currentTick + ticks, mine?.until ?? 0), souls: Math.max(souls, mine?.souls ?? 0) });
  if (curses.size > 200) for (const [id, c] of curses) if (c.until < system.currentTick) curses.delete(id);   // mobs that wandered off
}
export function cursedBy(mob) {
  const c = curses.get(mob?.id);
  if (!c) return undefined;
  if (c.until < system.currentTick) { curses.delete(mob.id); return undefined; }
  return c.by;
}
export const CURSE_MULT = 1.5;
let bonusTick = 0;
const bonused = new Set();   // the mobs a curse bonus was added to this tick (its own hurt event must not add another)
/** A hit landed (events/damage.js entityHurt): the Necromancer's melee or their risen hit a mob they cursed: half again on top. */
export function onHit(mob, damage, source) {
  const d = source?.damagingEntity;
  if (!mob?.isValid || !(damage > 0) || !d || d.id === mob.id) return;
  const owner = isPlayer(d) ? d : isRisen(d) ? ownerOfRisen(d) : undefined;
  if (!owner || classOf(owner) !== "necromancer") return;
  if (isPlayer(mob) && !mayHit(owner, mob)) return;
  if (isRisen(d)) { st(owner).lastCombat = system.currentTick; if (hostile(mob)) jobXp(owner, 0.25); }
  bossSouls(owner, mob);
  if (isPlayer(d)) prey.set(owner.id, { id: mob.id, until: system.currentTick + 200 });   // the Risen Creeper may blow it up too
  if (isPlayer(d) && source.cause !== "entityAttack") return;   // skills add the curse bonus themselves (api.js hurt)
  if (bonusTick !== system.currentTick) { bonusTick = system.currentTick; bonused.clear(); }
  if (cursedBy(mob) !== owner.id || bonused.has(mob.id)) return;
  bonused.add(mob.id);
  takeHealth(mob, damage * (CURSE_MULT - 1), { cause: "magic", damagingEntity: owner });   // 0.22.1: past the protection of the hit it adds to (hits.js)
}

// ---- 0.20.0: the Risen Creeper (John: "they explode but dont break any blocks") ----
// The entity lights its own fuse next to its prey (event mcrpg:lit) and its explosion is only the look and the bang: no
// blocks, no damage, no push. The harm is done here just before the bang, so it only ever hits hostile mobs and the mob
// its Necromancer is fighting (since 0.43.0 also a player outside their party), never a risen, a minion, a pet or a villager.
export const CREEPER = "mcrpg:risen_creeper";
export const FUSE_TICKS = 28;          // the entity's fuse is 1.5 s (30 ticks, tools/make_risen.py FUSE)
export const BLAST = { radius: 4, max: 28, min: 8 };   // 14 hearts at the centre, 4 at the edge (0.47.0: enough for a zombie beside it); more as you level up
const prey = new Map();                // player id -> { id: the mob they hit last, until: tick }
const blown = new Set();               // creepers whose blast has been dealt
/** The fuse is lit (events/damage.js dataDrivenEntityTrigger). */
export function creeperLit(e) {
  if (e?.typeId !== CREEPER) return;
  system.runTimeout(() => { if (e.isValid) blast(e); }, FUSE_TICKS);
  // it's gone with the bang; if the game kept it for some reason, it crumbles
  system.runTimeout(() => { if (e.isValid) crumble({ entity: e }, true); }, FUSE_TICKS + 20);
}
/** Deal the blast, once per creeper. at/dim: where it was, if it's already gone. */
export function blast(e, at, dim) {
  if (!e || blown.has(e.id)) return;
  blown.add(e.id); if (blown.size > 100) blown.delete(blown.values().next().value);
  let near = [];
  try { at ??= { ...e.location }; dim ??= e.dimension; near = dim.getEntities({ location: at, maxDistance: BLAST.radius + 3, excludeFamilies: ["inanimate", RISEN_FAMILY, "mcrpg_minion"] }); } catch { return; }
  const owner = ownerOfRisen(e), hunted = owner && prey.get(owner.id);
  for (const m of near) {
    if (!m.isValid || m.id === e.id || (isPlayer(m) && !(owner && mayHit(owner, m)))) continue;
    if (!hostile(m) && !(hunted?.id === m.id && hunted.until >= system.currentTick)) continue;
    try { if (m.getComponent?.("minecraft:tameable")?.isTamed) continue; } catch { /* not tameable */ }
    const d = Math.max(0, dist(m.location, at) - bodyOf(m).extent.x);   // 0.38.0: to its side, not its middle: a big mob was out of reach
    if (d > BLAST.radius) continue;
    const dmg = Math.round(stronger(BLAST.max - (BLAST.max - BLAST.min) * (d / BLAST.radius), owner ? stageOf(owner) : 0));
    try { m.applyDamage(dmg, e.isValid ? { cause: "entityExplosion", damagingEntity: e } : { cause: "entityExplosion", damagingEntity: owner }); } catch { continue; }
    try { const k = 1.2 / Math.max(0.5, d); m.applyKnockback({ x: (m.location.x - at.x) * k, z: (m.location.z - at.z) * k }, 0.35); } catch { /* it died, or can't be pushed */ }
  }
}
/** The bang itself (events/damage.js explosion): never a block, and the blast is dealt now if the fuse event was missed. */
export function creeperBang(ev) {
  if (ev.source?.typeId !== CREEPER) return;
  try { ev.setImpactedBlocks([]); } catch { /* it breaks none anyway */ }
  const e = ev.source, dim = ev.dimension;
  if (blown.has(e.id)) return;
  let at; try { at = { ...e.location }; } catch { return; }
  system.run(() => blast(e, at, dim));
}

/** Every second (events/loops.js): the risen crumble when their Necromancer changes class. */
export function tickNecro(player) {
  const list = readList(player);
  if (!list.length) return;
  if (classOf(player) !== "necromancer") { crumbleAll(player); notify(player, "§7Your risen crumble to dust", 50); return; }
  growHelpers(player, risenOf(player).map((m) => m.entity));   // 0.47.0: your level went up
}
