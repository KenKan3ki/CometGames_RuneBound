// Runebound Summoner (phase 5): minions. A summon skill calls a minion (mcrpg:spirit_wolf, mcrpg:wisp,
// mcrpg:stone_golem, made by tools/make_minions.py), tames it to the Summoner and remembers it. Each living minion
// binds part of the Summoner's mana: their max mana drops by that much until the minion dies or is dismissed
// (classes.js RESOURCES.bound reads st(player).boundLocked). At most BOUND_CAP can be bound, so 20 mana stays free
// for Command and Empower; a summon that doesn't fit sends the oldest minions away first.
// Minions follow, guard and fight on their own (entity behaviour). Their hits give the Summoner job XP and count as
// a fight; their kills give class XP (events/life.js).
import { bonusOf } from "./armor_sets.js";
import { system, world } from "@minecraft/server";
import { classOf, getRes, setRes } from "./classes.js";
import { moreToBind } from "../food/meal_effect.js";
import { st } from "./state.js";
import { notify } from "./notify.js";
import { hostile, jobXp } from "./levels.js";
import { growHelpers, startHealth } from "./helper_growth.js";
import { HELPER_DMG } from "./hits.js";
import { eager, enlist, obey } from "./orders.js";
import { mayHit } from "./party.js";
import { open, roomIn } from "./models.js";

/** bound: the mana it locks, and what calling it costs: `cost` in its scroll's file is the same number (0.72.0, checked in t_grimoire.mjs). */
export const MINIONS = {
  "mcrpg:spirit_wolf": { name: "Spirit Wolf", bound: 20 },
  "mcrpg:wisp":        { name: "Wisp", bound: 25 },
  "mcrpg:stone_golem": { name: "Stone Golem", bound: 50 },
  // 0.14.0: John's four new minions (models and animations his; behaviour from minions_new/tools/bp.py)
  "mcrpg:ember_imp":      { name: "Ember Imp", bound: 15 },
  "mcrpg:frost_sprite":   { name: "Frost Sprite", bound: 20 },
  "mcrpg:thorn_guardian": { name: "Thorn Guardian", bound: 35 },
  "mcrpg:rune_sentinel":  { name: "Rune Sentinel", bound: 30, leash: 32 },   // stands where it was called; sent away if you go too far
  // 0.48.0: John's beasts (0.68.0: the spider and the mammoth instead of two of them); what they do beside hitting: beasts.js
  "mcrpg:spindle_spider": { name: "Spindle Spider", bound: 25 },
  "mcrpg:storm_raven":    { name: "Storm Raven", bound: 25 },
  "mcrpg:crystal_beetle": { name: "Crystal Beetle", bound: 35 },
  "mcrpg:sky_manta":      { name: "Sky Manta", bound: 60 },   // a mount
  "mcrpg:frost_mammoth":  { name: "Frost Mammoth", bound: 70 },
  "mcrpg:spirit_dragon":  { name: "Spirit Dragon", bound: 80 },
};
export const BOUND_CAP = 80;
/** The most a player can bind: 20 more with the full Binder set (its max mana grows by 20 too, so 20 still stays free). */
export const boundCap = (player) => BOUND_CAP + bonusOf(player, "summoner", "mana", 0) + overbound(player) + moreToBind(player);
/** 0.28.0 Overbind: 40 more for a while (your mana grows by as much: classes.js RESOURCES.bound). */
export const OVERBIND = 40;
export const overbound = (player) => (st(player).overbind ? OVERBIND : 0);
export function overbind(player, ticks) { st(player).overbind = system.currentTick + ticks; }
/** Overbind ran out: the minions that no longer fit leave, the newest first. */
function overbindEnds(player) {
  const why = st(player).overbind ? "Overbind ends" : "Less mana to bind";   // or a bowl meal ran out (0.31.0)
  st(player).overbind = undefined;
  const list = minionsOf(player), sent = [];
  while (list.length && boundLocked(player) > boundCap(player)) { const m = list.pop(); dismiss(m); sent.push(MINIONS[m.type].name); save(player, list); }
  setRes(player, "summoner", getRes(player, "summoner"));
  notify(player, sent.length ? `§7${why}: ${sent.join(" and ")} left` : `§7${why}`, 50);
}
// Minions that lock nothing and leave by themselves (Twin Spirits, Last Guardian). After a restart nobody remembers when, so they go at once.
const guests = new Set();
export function summonGuest(player, type, at, ticks, staff, runes) {
  const e = summon(player, type, at, staff, { ...runes, bound: 0, pack: false, secondLife: false, eager: true });
  if (!e) return undefined;
  guests.add(e.id);
  system.runTimeout(() => { guests.delete(e.id); if (player.isValid && e.isValid) release(player, e.id); else if (e.isValid) dismiss({ entity: e }); }, ticks);
  return e;
}
export const MINION_FAMILY = "mcrpg_minion";
export const OWNER_KEY = "mcrpg:owner";
const LIST_KEY = "mcrpg:minions";   // on the player: JSON [[entity id, type id, mana bound], ...], oldest first
const FIRE_KEY = "mcrpg:fire";        // on a minion called with the Blaze Staff: seconds of fire its hits give

const readList = (player) => {
  try { const v = player.getDynamicProperty(LIST_KEY); return typeof v === "string" ? JSON.parse(v) : []; } catch { return []; }
};
const writeList = (player, list) => { try { player.setDynamicProperty(LIST_KEY, JSON.stringify(list)); } catch { /* left */ } };
const entityOf = (id) => { try { const e = world.getEntity(id); return e?.isValid ? e : undefined; } catch { return undefined; } };
export const isMinion = (e) => !!MINIONS[e?.typeId];

/** The player's living minions, oldest first: [{ id, type, entity }]. Forgets the ones that died or vanished. */
export function minionsOf(player) {
  const list = readList(player), alive = [];
  for (const [id, type, bound] of list) {
    const entity = entityOf(id);
    if (entity && MINIONS[type]) alive.push({ id, type, entity, bound: bound ?? MINIONS[type].bound });
  }
  if (alive.length !== list.length) save(player, alive);
  else st(player).boundLocked = alive.reduce((n, m) => n + m.bound, 0);
  return alive;
}
export const boundLocked = (player) => st(player).boundLocked ?? 0;
/** Write the list and work out how much mana it binds. */
function save(player, list) {
  writeList(player, list.map((m) => [m.id, m.type, m.bound]));
  st(player).boundLocked = list.reduce((n, m) => n + m.bound, 0);
}

/** Send a minion away (a puff of green, then gone). */
export function dismiss(m, quiet = false) {
  const e = m.entity ?? entityOf(m.id);
  if (!e?.isValid) return;
  for (const f of minionLeaves) f(e);
  try {
    const l = e.location;
    if (!quiet) for (let k = 0; k < 6; k++) e.dimension.spawnParticle("minecraft:villager_happy", { x: l.x + Math.random() - 0.5, y: l.y + 0.3 + Math.random(), z: l.z + Math.random() - 0.5 });
    e.remove();
  } catch { /* gone */ }
}
/** 0.20.0: send one minion away (engine/send_away.js). Returns the mana it frees, 0 if it wasn't on the list. */
export function release(player, id) {
  const list = minionsOf(player), m = list.find((x) => x.id === id);
  if (!m) return 0;
  dismiss(m);
  save(player, list.filter((x) => x.id !== id));
  return m.bound;
}
export function dismissAll(player) {
  for (const m of minionsOf(player)) dismiss(m);
  save(player, []);
}

/** Owner of a minion (a player online), or undefined. */
export function ownerOf(minion) {
  let id; try { id = minion.getDynamicProperty(OWNER_KEY); } catch { return undefined; }
  return id ? world.getAllPlayers().find((p) => p.id === id) : undefined;
}

/**
 * Call a minion next to the player. Sends the oldest away first if the new one wouldn't fit under BOUND_CAP.
 * Returns the entity, or undefined if it couldn't be placed.
 */
export function summon(player, type, at, staff = {}, runes = {}) {
  let bound = Math.min(Math.round(MINIONS[type].bound * (staff.boundMult ?? 1) * (runes.boundMult ?? 1)), boundCap(player));   // 0.72.0: a dragon with Empower would lock 120 and be sent away a second later
  if (runes.pack) bound = runes.second ? Math.floor(bound / 2) : Math.ceil(bound / 2);   // Pack: the pair locks what one would
  if (runes.bound != null) bound = runes.bound;
  const list = minionsOf(player);
  const sent = [];
  let e;
  try { e = player.dimension.spawnEntity(type, at); } catch (err) { console.warn(`[spellbook] ${type} can't be placed: ${err}`); return undefined; }   // before the others leave to make room (0.48.1)
  while (list.length && boundLocked(player) + bound > boundCap(player)) {
    const old = list.shift(); dismiss(old); sent.push(MINIONS[old.type].name);
    save(player, list);
  }
  try { e.getComponent("minecraft:tameable")?.tame(player); } catch { /* the bound group still follows the owner via the event */ }
  // make sure the follow/guard behaviour is on even if tame() didn't fire the tame event (adding the group twice is harmless)
  try { e.triggerEvent("mcrpg:bound"); } catch { /* old entity */ }
  try { e.setDynamicProperty(OWNER_KEY, player.id); } catch { /* old entity */ }
  try { e.nameTag = ""; } catch { /* ignore */ }
  if (runes.eager) eager(e);
  enlist(player, e);   // 0.43.0: the mode your summons are in (orders.js)
  // the staff's bonus stays with the minion: the Blaze Staff's fire, the Golden Staff's extra hearts
  if (staff.fire) { try { e.setDynamicProperty(FIRE_KEY, staff.fire); } catch { /* old entity */ } }
  startHealth(player, e, { extra: (staff.hearts ?? 0) * 2, more: runes.more ?? 0 }, runes.hp ?? 1);
  if (runes.dmg && runes.dmg !== 1) { try { e.setDynamicProperty(HELPER_DMG, runes.dmg); } catch { /* old entity */ } }
  if (runes.lifebond) { try { e.setDynamicProperty(LIFEBOND, true); } catch { /* old entity */ } }
  if (runes.secondLife) second.set(e.id, { type, owner: player.id, bound, staff, runes });
  list.push({ id: e.id, type, entity: e, bound });
  save(player, list);
  // the bound mana comes off the top: current mana can't sit above the new max
  setRes(player, "summoner", getRes(player, "summoner"));
  if (sent.length) notify(player, `§7${sent.join(" and ")} ${sent.length > 1 ? "were" : "was"} sent away to make room`, 50);
  return e;
}

// ---- Second Life (rune): the minion gets back up once, with half its health
const second = new Map();   // minion id -> how to call it again
/** A minion died (events/life.js entityDie). */
export function minionDied(dead) {
  const s = second.get(dead?.id);
  if (!s) return false;
  second.delete(dead.id);
  let at; try { at = { ...dead.location }; } catch { return false; }
  system.runTimeout(() => {
    const player = world.getAllPlayers().find((p) => p.id === s.owner);
    if (!player?.isValid || classOf(player) !== "summoner") return;
    const e = summon(player, s.type, at, s.staff, { ...s.runes, pack: false, secondLife: false, hp: 0.5, bound: s.bound });
    if (!e) return;
    notify(player, `§dSecond Life: §7your ${MINIONS[s.type].name} gets back up`, 50);
    try { for (let k = 0; k < 12; k++) player.dimension.spawnParticle("minecraft:totem_particle", { x: at.x + Math.random() - 0.5, y: at.y + Math.random() * 1.2, z: at.z + Math.random() - 0.5 }); player.dimension.playSound("random.totem", at, { volume: 0.5, pitch: 1.4 }); } catch { /* unloaded */ }
  }, 20);
  return true;
}

// ---- Lifebond (rune): a minion or risen within 8 blocks takes a third of the damage you take
export const LIFEBOND = "mcrpg:lifebond";
/** You took `damage` (events/damage.js): `helpers` are your living minions and risen. */
export function shareHurt(player, damage, helpers) {
  if (!(damage > 0)) return false;
  const l = player.location;
  for (const e of helpers) {
    try {
      if (!e.isValid || !e.getDynamicProperty(LIFEBOND)) continue;
      const m = e.location;
      if (Math.hypot(m.x - l.x, m.y - l.y, m.z - l.z) > 8) continue;
      const h = player.getComponent("minecraft:health");
      if (!h || h.currentValue <= 0) return false;
      h.setCurrentValue(Math.min(h.effectiveMax, h.currentValue + damage / 3));
      e.applyDamage(damage / 3);
      for (let k = 1; k < 8; k++) player.dimension.spawnParticle("minecraft:heart_particle", { x: l.x + (m.x - l.x) * k / 8, y: l.y + 1 + (m.y - l.y) * k / 8, z: l.z + (m.z - l.z) * k / 8 });
      return true;
    } catch { /* gone */ }
  }
  return false;
}

/** Every second (events/loops.js): keep the bound mana right, and send minions away if the class changed. A minion
 *  that was out of reach (unloaded) when it was checked is forgotten and frees its mana; if it shows up again near
 *  its Summoner it's sent away, so it can't fight for free. */
export function tickSummons(player) {
  const list = readList(player);
  if (list.length && classOf(player) !== "summoner") { dismissAll(player); notify(player, "§7Your minions fade away", 50); return; }
  const before = st(player).boundLocked ?? 0;
  const alive = list.length ? minionsOf(player) : [];
  if (!list.length) st(player).boundLocked = 0;
  if (alive.length < list.length && boundLocked(player) < before) notify(player, `§7A minion is gone. §a${before - boundLocked(player)} mana §7is free again.`, 50);
  growHelpers(player, alive.map((m) => m.entity));   // 0.47.0: your level went up
  tickPosts(player, alive);
  if (st(player).overbind ? st(player).overbind <= system.currentTick : boundLocked(player) > BOUND_CAP + 20 + moreToBind(player)) { overbindEnds(player); return; }
  for (const m of alive) if (m.bound === 0 && !guests.has(m.id)) release(player, m.id);
  // a minion that can't follow (the Rune Sentinel) is sent away once its Summoner is too far from it
  const far = alive.filter((m) => { const r = MINIONS[m.type].leash; if (!r) return false;
    try { const a = m.entity.location, b = player.location; return m.entity.dimension.id !== player.dimension.id || Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) > r; } catch { return false; } });
  if (far.length) {
    for (const m of far) dismiss(m);
    save(player, alive.filter((m) => !far.includes(m)));
    notify(player, `§7${far.map((m) => MINIONS[m.type].name).join(" and ")} ${far.length > 1 ? "were" : "was"} too far away and faded`, 50);
  }
  if (system.currentTick % 100 >= 20) return;
  let near = [];
  try { near = player.dimension.getEntities({ families: [MINION_FAMILY], location: player.location, maxDistance: 48 }); } catch { return; }
  const mine = new Set(alive.map((m) => m.id));
  for (const e of near) {
    if (mine.has(e.id) || !isMinion(e)) continue;
    let owner; try { owner = e.getDynamicProperty(OWNER_KEY); } catch { continue; }
    if (owner === player.id) dismiss({ entity: e }, true);
  }
}

/** Called with (minion, mob, damage) for every hit of a minion (beasts.js). */
export const minionHits = [];
/** Called with a minion that is about to be sent away (beasts.js). */
export const minionLeaves = [];
/** A minion hit a mob for `damage`: the Summoner was in a fight, and hits on hostile mobs are their class job. */
export function minionHit(minion, mob, damage) {
  if (!mob?.isValid || isMinion(mob)) return;
  const owner = ownerOf(minion);
  if (mob.typeId === "minecraft:player" && !(owner && mayHit(owner, mob))) return;
  if (!owner || classOf(owner) !== "summoner") return;
  st(owner).lastCombat = system.currentTick;
  if (hostile(mob)) jobXp(owner, Math.max(0.5, (damage ?? 0) * 0.5));
  let fire; try { fire = minion.getDynamicProperty(FIRE_KEY); } catch { /* none */ }
  if (fire) { try { mob.setOnFire(fire, true); } catch { /* fire-proof */ } }
  for (const f of minionHits) f(minion, mob, damage);
  // the Thorn Guardian's roots hold what it hits in place for 2 seconds (JSON alone can only give Slowness I)
  if (minion.typeId === "mcrpg:thorn_guardian") { try { mob.addEffect("slowness", 40, { amplifier: 4, showParticles: true }); } catch { /* immune */ } }
}

// ---- 0.26.0 Guard Spot: a minion with a post stays there (entity event mcrpg:guard takes its follow and teleport-to-owner behaviours off,
// mcrpg:follow puts them back). It still fights what comes near; past POST_LEASH blocks from its post it's put back.
const POST_KEY = "mcrpg:post";
export const POST_LEASH = 14, POST_FAR = 40;
export const postOf = (e) => { try { const v = e.getDynamicProperty(POST_KEY); return typeof v === "string" ? JSON.parse(v) : undefined; } catch { return undefined; } };
const tell = (e) => { const p = ownerOf(e); if (p) obey(p, e); };
/** The player's minions that guard a spot. */
export const posted = (player) => minionsOf(player).filter((m) => postOf(m.entity));
/** Send a minion to stand guard at `at`. The Rune Sentinel stands where it was called, so it can't. */
export function sendToPost(m, at) {
  if (MINIONS[m.type].leash) return false;
  try { m.entity.setDynamicProperty(POST_KEY, JSON.stringify({ x: +at.x.toFixed(2), y: +at.y.toFixed(2), z: +at.z.toFixed(2) })); tell(m.entity); m.entity.teleport(at); return true; } catch { return false; }
}
/** It follows you again. */
export function unpost(m) {
  if (!postOf(m.entity)) return false;
  try { m.entity.setDynamicProperty(POST_KEY, undefined); tell(m.entity); return true; } catch { return false; }
}
/** Every second: a guard that ran off goes back; when you leave, they all come along. */
function tickPosts(player, alive) {
  let back = 0;
  for (const m of alive) {
    const at = postOf(m.entity);
    if (!at) continue;
    try {
      const me = player.location, l = m.entity.location;
      if (m.entity.dimension.id !== player.dimension.id || Math.hypot(at.x - me.x, at.y - me.y, at.z - me.z) > POST_FAR) { unpost(m); m.entity.teleport(me, { dimension: player.dimension }); back++; }
      else if (Math.hypot(at.x - l.x, at.y - l.y, at.z - l.z) > POST_LEASH) m.entity.teleport(at);
    } catch { /* gone */ }
  }
  if (back) notify(player, "§aToo far from their post: your minions come back to you", 50);
}

/** Is there a place for a minion here? A free spot about two blocks in front of the player, on the ground. */
export function spotNear(player, dist = 2) {
  const d = player.getViewDirection(), l = player.location;
  const len = Math.hypot(d.x, d.z) || 1;
  const x = l.x + (d.x / len) * dist, z = l.z + (d.z / len) * dist;
  for (let dy = 1; dy >= -3; dy--) {
    try {
      const b = player.dimension.getBlock({ x: Math.floor(x), y: Math.floor(l.y) + dy - 1, z: Math.floor(z) });
      const above = player.dimension.getBlock({ x: Math.floor(x), y: Math.floor(l.y) + dy, z: Math.floor(z) });
      if (b && !open(b) && !b.isLiquid && roomIn(above)) return { x, y: Math.floor(l.y) + dy, z };
    } catch { break; }
  }
  return { x: l.x, y: l.y, z: l.z };
}
