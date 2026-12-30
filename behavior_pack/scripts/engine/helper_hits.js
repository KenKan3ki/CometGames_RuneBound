// 0.38.0 The summons' hits: the Spirit Wolf, Stone Golem, Thorn Guardian, the hawk and the Risen that fight up close, and the shots.
// John, Dec 25: "the[y] often miss in close range too as if they dont have much range". Two reasons, besides their short reach (entity files):
//  1. Minecraft protects a mob for half a second after a hit. When you had just hit it, a bite or a bolt that is not
//     stronger than your own hit did nothing at all. Here it takes the health anyway (hits.js takeHealth), once.
//  2. The heavy ones hit half a second after they start to swing, and their target had stepped or been knocked back by then.
//     A summon that has an enemy within its reach for a whole attack without landing one lands it now. So the most it can
//     do is what its page says: one hit per attack.
import { system, world } from "@minecraft/server";
import * as V from "./vec.js";
import { bodyOf, flyOn, isFriend, landedShot, onShot, playerOf, SHOTS } from "./helper_aim.js";
import { isHelper } from "./config.js";
import { classOf } from "./classes.js";
import { HAWK, hawkHit, isTamed } from "./hawk.js";
import { HELPERS } from "./helper_stats.js";
import { giveBack, helperMult, takeHealth, wasJustHit, wasProtected } from "./hits.js";
import { hostile } from "./levels.js";
import { growHelpers } from "./helper_growth.js";
import { orderFor } from "./orders.js";
import { isPlayer } from "./player.js";
import { isMinion, minionHit, minionsOf } from "./summons.js";
import { isRisen, risenOf } from "./necro.js";

const risen = (id, fx) => ({ damage: HELPERS[`mcrpg:risen_${id}`].hit, every: 20, reach: 1.2, fx });
/** damage in health points before it grows (helper_stats.js); every: ticks from one attack to the next; reach: blocks between the two bodies. The same as the entity files. */
export const FIGHTERS = {
  "mcrpg:spirit_wolf": { damage: HELPERS["mcrpg:spirit_wolf"].hit, every: 20, reach: 1.2 },
  "mcrpg:stone_golem": { damage: HELPERS["mcrpg:stone_golem"].hit, every: 26, reach: 2 },
  "mcrpg:thorn_guardian": { damage: HELPERS["mcrpg:thorn_guardian"].hit, every: 26, reach: 1.8 },   // its roots: summons.js minionHit
  "mcrpg:bog_toad": { damage: HELPERS["mcrpg:bog_toad"].hit, every: 26, reach: 1.8 },
  "mcrpg:storm_raven": { damage: HELPERS["mcrpg:storm_raven"].hit, every: 27, reach: 1.6 },
  "mcrpg:crystal_beetle": { damage: HELPERS["mcrpg:crystal_beetle"].hit, every: 22, reach: 1.5 },
  "mcrpg:ancient_treant": { damage: HELPERS["mcrpg:ancient_treant"].hit, every: 34, reach: 2 },
  [HAWK]: { damage: HELPERS[HAWK].hit, every: 18, reach: 1.4 },
  "mcrpg:risen_zombie": risen("zombie"), "mcrpg:risen_drowned": risen("drowned"), "mcrpg:risen_zombie_villager": risen("zombie_villager"), "mcrpg:risen_spider": risen("spider"),
  "mcrpg:risen_husk": risen("husk", ["weakness", 100, 0]),
  "mcrpg:risen_zombified_piglin": risen("zombified_piglin"),
  "mcrpg:risen_wither_skeleton": risen("wither_skeleton", ["wither", 200, 0]),
  "mcrpg:risen_cave_spider": risen("cave_spider", ["poison", 140, 0]),
};
const EVERY = 4;              // how often the summons in the world are looked at, in ticks
const SLACK = 6;              // its own attack comes first
const SETTLE = 60;            // a summon that just came doesn't fight yet (its arriving group, 3 s at most)
/** @type {Map<string, any>} summon id -> { e, kind, since, near, landed } */
const fighters = new Map();
const foes = new Map();       // player id -> { hit, by: the last one they hit and the last one that hit them, each { id, until } }
const hurtBy = new Map();     // summon id -> { id: what hit it last, until }
let loop;

const ownerId = (e) => { try { return e.getDynamicProperty("mcrpg:owner"); } catch { return undefined; } };
const fresh = (x) => (x && x.until > system.currentTick ? x : undefined);
/** The mob this summon's player is fighting: what they hit or what hit them, the latest, as far as its mode lets it (orders.js). */
export function foeOf(helper) {
  const f = foes.get(ownerId(helper)), hit = fresh(f?.hit), by = fresh(f?.by), o = modeOf(helper);
  const it = o === "standby" ? undefined : o === "hit" ? hit : o === "defend" ? by ?? fresh(hurtBy.get(helper.id)) : hit && by ? (hit.until >= by.until ? hit : by) : hit ?? by;
  return it?.id;
}
const modeOf = (helper) => { if (helper?.typeId === HAWK) return "fight"; const p = playerOf(helper); return p ? orderFor(p, helper) : "sight"; };
/** 0.43.0: may this summon go for this mob, in the mode it's in? */
export function wants(helper, mob) {
  const f = foes.get(ownerId(helper)), hit = fresh(f?.hit)?.id === mob.id, by = fresh(f?.by)?.id === mob.id || fresh(hurtBy.get(helper.id))?.id === mob.id;
  switch (modeOf(helper)) {
    case "standby": return false;
    case "hit": return hit;
    case "defend": return by;
    case "fight": return hit || by;   // the hawk only fights what you fight
    default: return hit || by || (hostile(mob) && !isPlayer(mob));
  }
}

/** Every second (events/loops.js): the summons this player has near them. */
export function watchHelpers(player) {
  const c = classOf(player), list = [];
  if (c === "summoner") for (const m of minionsOf(player)) list.push(m.entity);
  else if (c === "necromancer") for (const m of risenOf(player)) list.push(m.entity);
  if (c) {   // 0.64.0: a hawk follows and grows with whoever tamed it, whatever class they play
    const hawks = []; try { for (const h of player.dimension.getEntities({ type: HAWK, location: player.location, maxDistance: 32 })) if (isTamed(h) && ownerId(h) === player.id) hawks.push(h); } catch { /* unloaded */ }
    growHelpers(player, hawks); list.push(...hawks);
  }
  for (const e of list) if (FIGHTERS[e.typeId] && !fighters.has(e.id)) fighters.set(e.id, { e, kind: FIGHTERS[e.typeId], since: system.currentTick, near: undefined, landed: -99 });
  if (fighters.size && loop === undefined) loop = system.runInterval(look, EVERY);
}
/** A summon landed a hit on a mob (it did damage). */
function landed(helper, mob) {
  last.set(`${helper.id} ${mob.id}`, system.currentTick);
  if (last.size > 200) for (const [k, t] of last) if (t < system.currentTick - 10) last.delete(k);
  const f = fighters.get(helper.id);
  if (f) f.landed = system.currentTick;
}
const last = new Map();       // "summon mob" -> tick
const justLanded = (helper, mob) => system.currentTick - (last.get(`${helper.id} ${mob.id}`) ?? -99) <= 2;

/** Do what a hit of this summon does. Past the protection it takes the health itself; else it's a normal hit. */
export function land(helper, mob, kind, cause = "entityAttack") {
  if (!helper?.isValid || !mob?.isValid) return;
  if (wasJustHit(mob)) {
    const n = kind.damage * helperMult(helper, mob, ownerId(helper));
    if (!takeHealth(mob, n, { cause, damagingEntity: helper })) return;
    try { mob.dimension.playSound("game.player.hurt", mob.location, { volume: 0.4, pitch: 1.2 }); } catch { /* no sound */ }
    if (helper.typeId === HAWK) hawkHit(helper, mob); else if (isMinion(helper)) minionHit(helper, mob, n);
    landed(helper, mob);
  } else { try { if (mob.applyDamage(kind.damage, { cause, damagingEntity: helper })) landed(helper, mob); } catch { return; } }
  try {
    if (kind.fx) mob.addEffect(kind.fx[0], kind.fx[1], { amplifier: kind.fx[2] });
    if (kind.slow) mob.addEffect("slowness", kind.slow, { amplifier: 1 });
    if (kind.fire) mob.setOnFire(kind.fire, true);
  } catch { /* immune, or dead */ }
}

/** The enemy this summon should be hitting: within its reach, nothing between them. */
function enemyInReach(f) {
  const e = f.e, me = bodyOf(e);
  let best, gap = f.kind.reach;
  for (const m of e.dimension.getEntities({ location: e.location, maxDistance: f.kind.reach + me.extent.x * 1.5 + 4, excludeFamilies: ["inanimate", "mcrpg_minion", "mcrpg_risen"] })) {
    if (m.id === e.id || (isFriend(m, e)) || !wants(e, m)) continue;
    const b = bodyOf(m), side = Math.max(0, Math.abs(b.center.x - me.center.x) - b.extent.x - me.extent.x, Math.abs(b.center.z - me.center.z) - b.extent.z - me.extent.z);
    const up = Math.max(0, Math.abs(b.center.y - me.center.y) - b.extent.y - me.extent.y);
    if (side > gap || up > 0.8) continue;
    if ((m.getComponent("minecraft:health")?.currentValue ?? 0) <= 0) continue;
    const way = V.sub(b.center, me.center), far = V.len(way);
    if (far > 0.5 && e.dimension.getBlockFromRay(me.center, V.scale(way, 1 / far), { maxDistance: far, includePassableBlocks: false })) continue;
    best = m; gap = side;
  }
  return best;
}
function look() {
  if (__test.rest) { fighters.clear(); return; }
  const now = system.currentTick;
  for (const [id, f] of fighters) {
    try {
      if (!f.e.isValid) { fighters.delete(id); continue; }
      if (now - f.since < SETTLE || now - f.landed < f.kind.every + SLACK) continue;
      const mob = enemyInReach(f);
      if (!mob) { f.near = undefined; continue; }
      f.near ??= now;
      if (now - f.near >= f.kind.every + SLACK) { f.near = now; land(f.e, mob, f.kind); }
    } catch { fighters.delete(id); }   // unloaded
  }
  if (!fighters.size) { system.clearRun(loop); loop = undefined; }
}

// ---- events ----
world.afterEvents.entitySpawn.subscribe(({ entity }) => { try { if (SHOTS[entity.typeId]) onShot(entity, foeOf, wants); } catch { /* gone */ } });
world.afterEvents.entityHurt.subscribe(({ hurtEntity, damage, damageSource }) => {
  const by = damageSource?.damagingEntity;
  if (!by || !(damage > 0)) return;
  const now = system.currentTick, until = now + 200;
  if (isPlayer(by) && by.id !== hurtEntity.id && !isFriend(hurtEntity, by)) foes.set(by.id, { ...foes.get(by.id), hit: { id: hurtEntity.id, until } });
  if (isPlayer(hurtEntity) && by.id !== hurtEntity.id && !isFriend(by, hurtEntity)) foes.set(hurtEntity.id, { ...foes.get(hurtEntity.id), by: { id: by.id, until } });
  if (isHelper(hurtEntity.typeId) && !isFriend(by, hurtEntity)) { hurtBy.set(hurtEntity.id, { id: by.id, until }); if (hurtBy.size > 100) for (const [id, x] of hurtBy) if (x.until < now) hurtBy.delete(id); }
  if (!isPlayer(by) && isHelper(by.typeId)) {
    if (isFriend(hurtEntity, by) && damageSource.cause === "projectile" && (isMinion(by) || isRisen(by))) giveBack(hurtEntity, damage);   // its shot found you or another summon in the way
    else if (damageSource.cause !== "thorns") {   // the Crystal Beetle's shell isn't its horn
      landed(by, hurtEntity);
      // the protection took a part of it (a golem's slam right after your sword): the rest counts too
      const kind = damageSource.cause === "projectile" ? SHOTS[damageSource.damagingProjectile?.typeId] : FIGHTERS[by.typeId];
      if (kind && damage < kind.damage && wasProtected(hurtEntity)) takeHealth(hurtEntity, (kind.damage - damage) * helperMult(by, hurtEntity, ownerId(by)), { cause: damageSource.cause, damagingEntity: by });
    }
  }
});
/** A summon touched a mob with its bite, fist or shot. If the protection of an earlier hit swallowed it, it counts anyway. */
function touched(helper, mob, kind, cause) {
  if (!kind || !helper || !mob || isFriend(mob, helper) || !(isMinion(helper) || isRisen(helper) || helper.typeId === HAWK)) return;
  system.runTimeout(() => { try { if (helper.isValid && mob.isValid && !justLanded(helper, mob) && wasJustHit(mob)) land(helper, mob, kind, cause); } catch { /* gone */ } }, 1);
}
world.afterEvents.entityHitEntity.subscribe(({ damagingEntity, hitEntity }) => { if (!isPlayer(damagingEntity)) touched(damagingEntity, hitEntity, FIGHTERS[damagingEntity?.typeId]); });
world.afterEvents.projectileHitEntity.subscribe((ev) => {
  let kind, mob; try { kind = SHOTS[ev.projectile.typeId]; mob = kind && ev.getEntityHit()?.entity; } catch { return; }
  try {
    if (mob && (kind.risen ? isRisen(ev.source) : ev.source?.typeId === kind.by)) { if (isFriend(mob, ev.source)) flyOn(ev, mob, foeOf(ev.source), wants); else touched(ev.source, mob, kind, "projectile"); }
    landedShot(ev.projectile);
  } catch { /* gone */ }
});
export const __test = { fighters, foes, rest: false };   // rest: the tests of skills and runes count only what those do
