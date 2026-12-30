// 0.38.0 The summons' shots (Wisp, Ember Imp, Frost Sprite, Rune Sentinel, and the Risen that shoot arrows).
// John, Dec 25: "the projectiles almost always miss". The game aims a mob's shot once, at where its target stands, and leaves
// it alone: anything that walks is gone when the shot arrives, and the game can lift a shot for a drop that ours don't have.
// So as soon as a summon's shot is in the air it is aimed again, at the middle of its target and at where the target will be,
// and while it flies it keeps turning toward it a little. It flies past you, your pets and the other summons.
// Its speed stays the one in the entity's own file. The timer runs only while such a shot is in the air.
import { system, world } from "@minecraft/server";
import * as V from "./vec.js";
import { isHelper } from "./config.js";
import { HELPERS } from "./helper_stats.js";
import { hostile } from "./levels.js";
import { mayHit } from "./party.js";
import { isPlayer } from "./player.js";

/** speed and drop: blocks per tick and per tick² (projectile component); range: how far it may look for its target;
 *  damage, fire (seconds), slow (ticks): what a hit does, for a hit the game's half second of protection swallowed (helper_hits.js). */
export const SHOTS = {
  "mcrpg:wisp_bolt": { by: "mcrpg:wisp", speed: 2.2, drop: 0, range: 12, damage: HELPERS["mcrpg:wisp"].hit },
  "mcrpg:ember_bolt": { by: "mcrpg:ember_imp", speed: 1.1, drop: 0.02, range: 10, damage: HELPERS["mcrpg:ember_imp"].hit, fire: 5 },
  "mcrpg:frost_shard": { by: "mcrpg:frost_sprite", speed: 1.4, drop: 0, range: 12, damage: HELPERS["mcrpg:frost_sprite"].hit, slow: 60 },
  "mcrpg:rune_bolt": { by: "mcrpg:rune_sentinel", speed: 1.7, drop: 0, range: 16, damage: HELPERS["mcrpg:rune_sentinel"].hit },
  "minecraft:arrow": { risen: true, speed: 1.6, drop: 0.05, range: 15, damage: HELPERS["mcrpg:risen_skeleton"].file },
};
const TURN = 14;        // degrees a shot may turn each tick after it's aimed
const MAX_AGE = 50;     // ticks: a bolt that has hit nothing by then is removed (they have no gravity: they would fly on for good)
const NOT_MOBS = ["minecraft:item", "minecraft:xp_orb", "minecraft:armor_stand", "minecraft:arrow", "minecraft:painting", "minecraft:leash_knot"];
/** @type {Map<string, any>} shot id -> { e, kind, owner, mob, age, was } */
const flying = new Map();
let loop;

/** The middle and half size of a body. */
export function bodyOf(e) {
  try { const b = e.getAABB(); if (b?.extent?.y > 0) return b; } catch { /* old entity */ }
  return { center: V.up(e.location, 0.9), extent: { x: 0.3, y: 0.95, z: 0.3 } };
}
const tamed = (e) => { try { return !!e.getComponent("minecraft:tameable")?.isTamed; } catch { return false; } };
/** Whose summon this is, if they're online. */
export function playerOf(helper) { let id; try { id = helper.getDynamicProperty("mcrpg:owner"); } catch { return undefined; } return id ? world.getAllPlayers().find((p) => p.id === id) : undefined; }
/** You, your party (party.js), pets, minions and risen: what `helper` does never goes for them. */
export const isFriend = (e, helper) => (isPlayer(e) ? !isRival(e, helper) : isHelper(e?.typeId) || tamed(e));
const isRival = (e, helper) => { const p = helper && (isPlayer(helper) ? helper : playerOf(helper)); return !!p && mayHit(p, e); };
const alive = (e) => { try { return e.isValid && (e.getComponent("minecraft:health")?.currentValue ?? 0) > 0; } catch { return false; } };
const angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, V.dot(a, b)))) * 180 / Math.PI;

/** Which mob did the summon shoot at? Scripts can't ask the game, but it faces its target and shoots along the ground at it. */
export function targetOf(owner, kind, dir, foe, wants) {
  const from = bodyOf(owner).center;
  let near = [], best, score = Infinity;
  try { near = owner.dimension.getEntities({ location: owner.location, maxDistance: kind.range + 6, excludeTypes: NOT_MOBS, excludeFamilies: ["inanimate"] }); } catch { return undefined; }
  const flat = Math.hypot(dir.x, dir.z) > 0.05 ? V.flat(dir) : undefined;
  for (const e of near) {
    if (e.id === owner.id || isFriend(e, owner) || !alive(e) || (isPlayer(e) && !wants?.(e))) continue;
    const b = bodyOf(e), to = V.sub(b.center, from), d = Math.hypot(to.x, to.z);
    const wide = Math.atan2(b.extent.x + 0.3, Math.max(d, 0.1)) * 180 / Math.PI;
    const off = flat && d > 0.5 ? Math.max(0, angle(V.flat(to), flat) - wide) : 0;
    if (off > (kind.risen ? 22 : 12)) continue;
    const s = off + V.len(to) * 0.6 + ((wants ? wants(e) : hostile(e)) || e.id === foe ? 0 : 20) - (e.id === foe ? 6 : 0);
    if (s < score) { score = s; best = e; }
  }
  return best;
}

/** Which way to shoot from `from` to meet a body that moves by `v` each tick. */
export function lead(from, body, v, speed, drop) {
  let aim = body.center;
  for (let k = 0; k < 3; k++) {
    const t = Math.min(30, V.dist(from, aim) / speed);
    aim = { x: body.center.x + v.x * t, y: body.center.y + v.y * t + 0.5 * drop * t * t, z: body.center.z + v.z * t };
  }
  return V.norm(V.sub(aim, from));
}
/** How far the ray from `p` along `u` goes before it enters and leaves a body grown by `grow`, or undefined if it misses. */
export function through(p, u, b, grow = 0) {
  let a = 0, z = Infinity;
  for (const k of ["x", "y", "z"]) {
    const lo = b.center[k] - b.extent[k] - grow - p[k], hi = b.center[k] + b.extent[k] + grow - p[k];
    if (Math.abs(u[k]) < 1e-6) { if (lo > 0 || hi < 0) return undefined; continue; }
    const t1 = lo / u[k], t2 = hi / u[k];
    a = Math.max(a, Math.min(t1, t2)); z = Math.min(z, Math.max(t1, t2));
  }
  return a <= z ? [a, z] : undefined;
}
function turned(dir, to, deg) {
  const a = angle(dir, to);
  if (a <= deg) return to;
  return V.norm(V.add(V.scale(dir, 1 - deg / a), V.scale(to, deg / a)));
}

/** Aim one shot and send it on. */
function steer(s) {
  const at = s.e.location, body = bodyOf(s.mob), c = body.center;
  // how it moves: from one tick to the next where we have seen it, else what the game says (which counts gravity for walkers)
  let v = { x: 0, y: 0, z: 0 };
  if (s.was) { v = V.sub(c, s.was); if (V.len(v) > 1.5) v = { x: 0, y: 0, z: 0 }; }   // it teleported
  else { try { const g = s.mob.getVelocity(); v = { x: g.x, y: s.mob.isOnGround || Math.abs(g.y) < 0.1 ? 0 : g.y, z: g.z }; } catch { /* stands */ } }
  s.was = c;
  const to = lead(at, body, v, s.kind.speed, s.kind.drop);
  s.dir = s.dir && s.age > 1 && V.dist(at, c) > 2.5 ? turned(s.dir, to, TURN) : to;
  // a friend in the way: it goes on behind them
  const reach = through(at, s.dir, body)?.[0] ?? V.dist(at, c);
  let from = at;
  for (const f of s.e.dimension.getEntities({ location: at, maxDistance: s.kind.speed + 3 })) {
    if (f.id === s.e.id || SHOTS[f.typeId] || !isFriend(f, s.owner) || /fx_model|spike|_bolt|_shard/.test(f.typeId)) continue;
    const hit = through(from, s.dir, bodyOf(f), 0.3);
    if (hit && hit[0] < s.kind.speed * 1.6 && hit[1] < reach) from = V.add(from, V.scale(s.dir, hit[1] + 0.15));
  }
  if (from !== at) s.e.teleport(from);
  s.e.getComponent("minecraft:projectile").shoot(V.scale(s.dir, s.kind.speed), { uncertainty: 0 });
}
function tick() {
  for (const [id, s] of flying) {
    try {
      s.age++;
      if (!s.e.isValid) { flying.delete(id); continue; }
      if (s.age > MAX_AGE) { flying.delete(id); if (!s.kind.risen) s.e.remove(); continue; }
      if (!s.mob || !alive(s.mob)) continue;   // its target died: it flies on
      if (s.kind.risen && s.age > 20) continue;
      steer(s);
    } catch { flying.delete(id); }   // it hit something this tick
  }
  if (!flying.size) { system.clearRun(loop); loop = undefined; }
}

const isRisenId = (id) => !!id?.startsWith("mcrpg:risen_");
/** Something was shot (entitySpawn). foeOf(owner): the mob its player fights. The shot's owner and speed can come a tick after it. */
export function onShot(e, foeOf, wants, first = true) {
  const kind = SHOTS[e?.typeId];
  if (!kind || flying.has(e.id)) return;
  try {
    const p = e.getComponent("minecraft:projectile"), owner = p?.owner, dir = e.getVelocity();
    if ((!owner || V.len(dir) < 0.01) && first) { system.runTimeout(() => { if (e.isValid) onShot(e, foeOf, wants, false); }, 1); return; }
    if (!owner) return;
    if (kind.risen ? !isRisenId(owner.typeId) : owner.typeId !== kind.by) return;
    const s = { e, kind, owner, age: 0, mob: targetOf(owner, kind, dir, foeOf?.(owner), wants && ((m) => wants(owner, m))), was: undefined, dir: undefined };
    flying.set(e.id, s);
    if (loop === undefined) loop = system.runInterval(tick, 1);
    if (s.mob) steer(s);
  } catch { /* gone already */ }
}
/** A shot hit you, a pet or another summon before it could be aimed (they stood right in front of it): one more flies on from behind them. */
const again = new Map();   // shot id -> how many friends it has passed this way
export function flyOn(ev, friend, foe, wants) {
  const kind = SHOTS[ev.projectile.typeId], owner = ev.source, n = again.get(ev.projectile.id) ?? 0;
  if (!kind || !owner?.isValid || n > 2) return;
  const h = ev.hitVector, mob = flying.get(ev.projectile.id)?.mob ?? targetOf(owner, kind, h && V.len(h) > 0.05 ? h : owner.getViewDirection(), foe, wants && ((m) => wants(owner, m)));
  if (!mob || !alive(mob)) return;
  const at = ev.location, dir = V.norm(V.sub(bodyOf(mob).center, at)), out = through(at, dir, bodyOf(friend), 0.3)?.[1] ?? 1;
  if (out >= V.dist(at, bodyOf(mob).center)) return;
  const e = owner.dimension.spawnEntity(ev.projectile.typeId, V.add(at, V.scale(dir, out + 0.2))), p = e.getComponent("minecraft:projectile");
  p.owner = owner; p.shoot(V.scale(dir, kind.speed), { uncertainty: 0 });
  if (again.size > 50) again.clear();
  again.set(e.id, n + 1);
}
export const landedShot = (projectile) => { flying.delete(projectile.id); };
world.afterEvents.projectileHitBlock.subscribe(({ projectile }) => { try { flying.delete(projectile.id); } catch { /* gone */ } });
export const __test = { flying };
