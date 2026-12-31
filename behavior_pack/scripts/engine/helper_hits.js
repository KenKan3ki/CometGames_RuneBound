// 0.38.0 Who a helper may hit, what a hit of it does, and the hits of the Risen. The summons and the hawk fight in helper_fight.js since 0.66.0.
// John, Dec 25: "the[y] often miss in close range too as if they dont have much range". Two reasons:
//  1. Minecraft protects a mob for half a second after a hit. When you had just hit it, a bite that is not stronger than your own hit
//     did nothing at all. Here it takes the health anyway (hits.js takeHealth), once.
//  2. Their target had stepped or been knocked back by then. A Risen that has an enemy within its reach for a whole attack without
//     landing one lands it now. So the most it can do is what its page says: one hit per attack.
import { system, world } from "@minecraft/server";
import * as V from "./vec.js";
import { alive, bodyOf, flyOn, isFriend, landedShot, onShot, playerOf, SHOTS } from "./helper_aim.js";
import { isHelper } from "./config.js";
import { classOf } from "./classes.js";
import { HAWK, hawkHit, isTamed } from "./hawk.js";
import { HELPERS } from "./helper_stats.js";
import { giveBack, helperMult, takeHealth, wasJustHit, wasProtected } from "./hits.js";
import { hostile } from "./levels.js";
import { growHelpers } from "./helper_growth.js";
import { onOrder, orderFor } from "./orders.js";
import { isPlayer } from "./player.js";
import { isMinion, minionHit, minionsOf } from "./summons.js";
import { isRisen, risenOf } from "./necro.js";
import { isNudge } from "./taunt.js";

const risen = (id, fx) => ({ damage: HELPERS[`mcrpg:risen_${id}`].hit, every: 20, reach: 1.2, fx });
/** damage in health points before it grows (helper_stats.js); every: ticks from one attack to the next; reach: blocks between the two bodies. The same as the entity files. */
export const FIGHTERS = {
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
export const modeOf = (helper) => { if (helper?.typeId === HAWK) return "fight"; const p = playerOf(helper); return p ? orderFor(p, helper) : "sight"; };
/** 0.66.0: you switched the mode. The fights from before are over: from now on it counts whom you hit and who hits you. */
onOrder.push((player, helpers) => { foes.delete(player.id); for (const e of helpers) hurtBy.delete(e.id); });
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

/** Every second (events/loops.js): the summons this player has near them; returns them for helper_fight.js. */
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
  return list;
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

const NEVER = ["inanimate", "mcrpg_minion", "mcrpg_risen"];
/** Nothing solid between two points (grass and flowers don't count). */
export function clear(dim, from, to) {
  const way = V.sub(to, from), far = V.len(way);
  return far < 0.5 || !dim.getBlockFromRay(from, V.scale(way, 1 / far), { maxDistance: far, includePassableBlocks: false });
}
/** The enemies this helper may go for within `range` blocks of it that it can see, nearest first; the one its player fights comes before all. */
export function foesNear(e, range, from = 0) {
  const me = bodyOf(e).center, first = foeOf(e), out = [];
  let near = []; try { near = e.dimension.getEntities({ location: e.location, maxDistance: range + 3, excludeFamilies: NEVER, excludeTypes: ["minecraft:item", "minecraft:xp_orb"] }); } catch { return out; }
  for (const m of near) {
    if (m.id === e.id || isFriend(m, e) || !alive(m) || !wants(e, m)) continue;
    const b = bodyOf(m), d = V.dist(b.center, me);
    if (d - b.extent.x > range || d < from || !clear(e.dimension, me, b.center)) continue;
    out.push({ m, d: m.id === first ? -1 : d });
  }
  return out.sort((a, b) => a.d - b.d).map((x) => x.m);
}
/** The enemy this helper should be hitting: at most `reach` blocks between the two bodies, nothing in the way. `first`: this one if it can. */
export function enemyInReach(e, reach, first) {
  const me = bodyOf(e);
  let best, gap = reach;
  for (const m of e.dimension.getEntities({ location: e.location, maxDistance: reach + me.extent.x * 1.5 + 4, excludeFamilies: NEVER })) {
    if (m.id === e.id || (isFriend(m, e)) || !wants(e, m)) continue;
    const b = bodyOf(m), side = Math.max(0, Math.abs(b.center.x - me.center.x) - b.extent.x - me.extent.x, Math.abs(b.center.z - me.center.z) - b.extent.z - me.extent.z);
    const up = Math.max(0, Math.abs(b.center.y - me.center.y) - b.extent.y - me.extent.y);
    if (side > gap || up > 0.8 || !alive(m) || !clear(e.dimension, me.center, b.center)) continue;
    if (m.id === first?.id) return m;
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
      const mob = enemyInReach(f.e, f.kind.reach);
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
  if (!by || !(damage > 0) || isNudge(hurtEntity, by)) return;
  const now = system.currentTick, until = now + 200;
  if (isPlayer(by) && by.id !== hurtEntity.id && !isFriend(hurtEntity, by)) foes.set(by.id, { ...foes.get(by.id), hit: { id: hurtEntity.id, until } });
  if (isPlayer(hurtEntity) && by.id !== hurtEntity.id && !isFriend(by, hurtEntity)) foes.set(hurtEntity.id, { ...foes.get(hurtEntity.id), by: { id: by.id, until } });
  if (isHelper(hurtEntity.typeId) && !isFriend(by, hurtEntity)) { hurtBy.set(hurtEntity.id, { id: by.id, until }); if (hurtBy.size > 100) for (const [id, x] of hurtBy) if (x.until < now) hurtBy.delete(id); }
  if (!isPlayer(by) && isHelper(by.typeId)) {
    const f = foes.get(ownerId(by));   // 0.66.0: what you hit stays theirs for as long as they're at it
    for (const x of [f?.hit, f?.by]) if (x?.id === hurtEntity.id && fresh(x)) x.until = until;
    if (isFriend(hurtEntity, by) && damageSource.cause === "projectile" && isRisen(by)) giveBack(hurtEntity, damage);   // its shot found you or another summon in the way
    else if (damageSource.cause !== "thorns") {   // the Crystal Beetle's shell isn't its horn
      landed(by, hurtEntity);
      // the protection took a part of it (a golem's slam right after your sword): the rest counts too
      const kind = damageSource.cause === "projectile" ? SHOTS[damageSource.damagingProjectile?.typeId] : FIGHTERS[by.typeId];
      if (kind && damage < kind.damage && wasProtected(hurtEntity)) takeHealth(hurtEntity, (kind.damage - damage) * helperMult(by, hurtEntity, ownerId(by)), { cause: damageSource.cause, damagingEntity: by });
    }
  }
});
/** A Risen touched a mob with its bite, fist or arrow. If the protection of an earlier hit swallowed it, it counts anyway. */
function touched(helper, mob, kind, cause) {
  if (!kind || !helper || !mob || isFriend(mob, helper) || !isRisen(helper)) return;
  system.runTimeout(() => { try { if (helper.isValid && mob.isValid && !justLanded(helper, mob) && wasJustHit(mob)) land(helper, mob, kind, cause); } catch { /* gone */ } }, 1);
}
world.afterEvents.entityHitEntity.subscribe(({ damagingEntity, hitEntity }) => { if (!isPlayer(damagingEntity)) touched(damagingEntity, hitEntity, FIGHTERS[damagingEntity?.typeId]); });
world.afterEvents.projectileHitEntity.subscribe((ev) => {
  let kind, mob; try { kind = SHOTS[ev.projectile.typeId]; mob = kind && ev.getEntityHit()?.entity; } catch { return; }
  try {
    if (mob && isRisen(ev.source)) { if (isFriend(mob, ev.source)) flyOn(ev, mob, foeOf(ev.source), wants); else touched(ev.source, mob, kind, "projectile"); }
    landedShot(ev.projectile);
  } catch { /* gone */ }
});
export const __test = { fighters, foes, rest: false };   // rest: the tests of skills and runes count only what those do
