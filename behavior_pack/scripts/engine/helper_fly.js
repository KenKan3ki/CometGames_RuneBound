// 0.66.0 How the flying summons and your hawk fly. John, Dec 30: the hawk "never gets any closer to the mob", and "the spirit dragon, the hawk, the spirit,
// and all other flying mobs have the same defect that the crow once had". The game's own flying (navigation.fly) hops from spot to spot and never reaches
// a target on the ground. The crow was put right by a script that flies it (mobs/crow.js), and this is the same for these: the game gives them no
// speed and no gravity (tools/summon_fight.py), and every tick this script gives the push from the speed they have to the speed they should have.
// The speed never changes suddenly, and neither does the way they face.
//   fight   toward the enemy (the hawk goes up first and drops on it), and up again after a blow; those that shoot or breathe circle it slowly instead
//   escort  a spot of its own near you, never in front of your eyes, or over the spot it guards
//   perch   the hawk only: it comes down beside you once you stay somewhere, and takes off when you leave
// Standby and a rider (Sky Manta): it does nothing.
import { system } from "@minecraft/server";
import * as V from "./vec.js";
import { bodyOf, playerOf } from "./helper_aim.js";
import { HAWK } from "./hawk.js";
import { clear } from "./helper_hits.js";
import { postOf } from "./summons.js";

/** Blocks, blocks a tick, degrees a tick, ticks. */
export const FLY = {
  ease: [0.07, 0.06],      // how much its speed may change in a tick: sideways, up and down
  turn: 24,                // how fast it turns
  circle: 0.1,             // the speed of one that circles its enemy
  near: 2.6, up: 1.9,      // where it hovers: this far from you, this high above your feet
  view: 55,                // degrees to each side of where you look that it keeps out of
  hurry: 1.6,              // times its speed when it's far behind
  lost: 20, hidden: 60,    // farther from you than this, or behind something that hides you this long (you went into a house): it comes to you at once
  drop: [0.09, 0.1],       // how much the hawk's speed may change in a tick when it dives
  perch: 7,                // the hawk stays down while you're this near
};
const deg = (v) => Math.atan2(-v.x, v.z) * 180 / Math.PI;
const wrap = (a) => ((a + 540) % 360 + 360) % 360 - 180;
const hop = (x, to, step) => x + Math.max(-step, Math.min(step, to - x));
const ZERO = { x: 0, y: 0, z: 0 };

/** Turn toward this way of facing (degrees). */
export function turnTo(f, yaw, step = FLY.turn) {
  f.yaw ??= f.e.getRotation().y; f.yaw = wrap(f.yaw + hop(0, wrap(yaw - f.yaw), step));
  f.e.setRotation({ x: 0, y: f.yaw });
}
const air = new Map();   // id -> what's in the air now: { f, tick }
/** A push away from the other ones that fly here, so that two at one enemy don't sit inside each other. */
function apart(f, me, now) {
  let x = 0, z = 0;
  for (const [id, o] of air) {
    if (now - o.tick > 5) { air.delete(id); continue; }
    if (id === f.e.id || !o.f.e.isValid || o.f.e.dimension.id !== f.e.dimension.id) continue;
    const b = bodyOf(o.f.e), dx = me.center.x - b.center.x, dz = me.center.z - b.center.z, d = Math.hypot(dx, dz), room = me.extent.x + b.extent.x + 0.4;
    if (d >= room || Math.abs(me.center.y - b.center.y) > me.extent.y + b.extent.y) continue;
    const s = 0.16 * (1 - d / room) / Math.max(d, 0.05); x += (d < 0.05 ? f.side * 0.05 : dx) * s; z += dz * s;
  }
  return { x, y: 0, z };
}
/** One tick toward `goal` (where its middle should be), at `speed` at most, slower as it gets there. */
function glide(f, goal, speed, now, soft = 0.12, ease = FLY.ease) {
  const { e } = f, me = bodyOf(e), to = V.sub(goal, me.center), n = V.len(to);
  let want = n > 0.05 ? V.scale(to, Math.min(speed, n * soft) / n) : ZERO;
  if (now % 3 === 0) {   // something solid ahead: over it, or round it when there's a roof
    const ahead = n > 0.6 ? V.add(me.center, V.scale(to, Math.min(1, (me.extent.x + 1.2) / n))) : undefined;
    try { f.wall = ahead && !clear(e.dimension, me.center, ahead) ? (clear(e.dimension, me.center, V.up(me.center, me.extent.y + 1)) ? "over" : "round") : undefined; }
    catch { f.wall = undefined; }   // the edge of the loaded world
  }
  if (f.wall === "over") want = { x: want.x * 0.4, y: speed * 0.8, z: want.z * 0.4 };
  else if (f.wall === "round") { const w = V.scale(V.rotY(V.flat({ x: to.x || 0.01, y: 0, z: to.z }), f.side * 100), speed * 0.7); want = { x: w.x, y: -0.05, z: w.z }; }
  want = V.add(want, apart(f, me, now)); air.set(e.id, { f, tick: now });
  const v = e.getVelocity(), was = f.v ?? v, [h, u] = ease;
  f.v = { x: hop(was.x, want.x, h), y: hop(was.y, want.y, u), z: hop(was.z, want.z, h) };
  e.applyImpulse(V.sub(f.v, v));
  return n;
}

/** Toward its enemy, or around it for those that keep their distance. The hawk goes over it first and drops on it. */
export function fight(f, now) {
  const { e, kind: { fly: k } } = f, dim = e.dimension, me = bodyOf(e), b = bodyOf(f.foe), flat = { x: me.center.x - b.center.x, y: 0, z: me.center.z - b.center.z }, d = Math.hypot(flat.x, flat.z);
  const out = d > 0.3 ? V.scale(flat, 1 / d) : { x: f.side, y: 0, z: 0 }, over = b.center.y + b.extent.y;
  let goal, speed = k.speed, soft = k.hold ? 0.12 : 0.35, ease;
  const lost = now - f.seen > 10; if (lost) f.above = b.center; else if (!k.hold || (f.above && V.dist(f.above, b.center) > 1.5)) f.above = undefined;
  if (f.above) goal = sky(f, b, 2.5, now) ? { x: b.center.x + out.x * 0.5, y: over + 2.5, z: b.center.z + out.z * 0.5 } : { x: b.center.x + out.x * 3, y: b.center.y + 0.3, z: b.center.z + out.z * 3 };   // it can't see it from where it was, in a pit or behind a wall: from above, or in under the roof
  else if (k.hold) {
    const r = k.hold + b.extent.x, there = Math.abs(d - r) < 1.2, w = there ? V.rotY(out, f.side * 25) : out;
    goal = { x: b.center.x + w.x * r, y: sky(f, b, b.extent.y + k.up, now) ? over + k.up : b.center.y + 0.3, z: b.center.z + w.z * r };   // lower under a roof
    if (there && !f.wall) speed = Math.max(FLY.circle, V.len(f.foe.getVelocity()));   // a walking enemy: it keeps up
  } else if (now < (f.rise ?? 0)) goal = V.add(me.center, { x: out.x * 1.5, y: 2, z: out.z * 1.5 });
  else if (k.dive && sky(f, b, k.dive, now) && (f.high = d > 6 || (f.high && d > 3.4 && me.center.y < b.center.y + k.dive + 0.5))) goal = { x: b.center.x + out.x * 2.5, y: b.center.y + k.dive, z: b.center.z + out.z * 2.5 };
  else {
    if (k.dive && me.center.y > b.center.y + 1.5 && now >= (f.rise ?? 0) + 6) { speed *= 1.3; ease = FLY.drop; soft = 0.22; }
    const r = b.extent.x + me.extent.x + 0.2;
    goal = { x: b.center.x + out.x * r, y: Math.max(b.center.y + b.extent.y * 0.3, b.center.y - b.extent.y + me.extent.y + 0.2), z: b.center.z + out.z * r };
    if (now % 5 === 0) f.tight = !clear(dim, b.center, goal);
    if (f.tight) goal = { x: b.center.x, y: over + me.extent.y + 0.2, z: b.center.z };   // no room beside it: from right above
  }
  glide(f, goal, speed, now, soft, ease);
  diving(f, !!k.dive && f.v.y < -0.12);
  turnTo(f, deg(V.sub(b.center, me.center)));
}
/** Is there open air over it? */
function sky(f, b, high, now) { if (f.sky === undefined || now % 10 === 0) f.sky = clear(f.e.dimension, b.center, V.up(b.center, high + 0.6)); return f.sky; }
/** The hawk's dive pose (hawk.entity.json). */
function diving(f, on) { if (f.e.typeId === HAWK && !!f.dive !== on) { f.dive = on; f.e.setProperty("mcrpg:dive", on); } }

let slots = 0;
/** With you, or over the spot it guards. */
export function escort(f, now) {
  const { e, kind: { fly: k } } = f, me = bodyOf(e), post = postOf(e), p = post ? undefined : playerOf(e);
  diving(f, false);
  if (!post && (!p || p.dimension.id !== e.dimension.id)) return void glide(f, me.center, k.speed, now);   // nobody to follow: it stays in the air where it is
  if (p && (f.floor === undefined || p.isOnGround || p.isInWater || Math.abs(p.location.y - f.floor) > 2.5)) f.floor = p.location.y;   // not up and down with your jumps
  const home = post ?? { ...p.location, y: f.floor }, look = p ? p.getRotation().y : 0;
  f.slot ??= slots++ * 137.5 % 360;
  if (p && now % 2 === 0) { const off = wrap(f.slot - look); if (Math.abs(off) < FLY.view) f.slot = wrap(f.slot + (off < 0 ? -5 : 5)); }   // out of your eyes
  const a = f.slot * Math.PI / 180, spot = (r, h) => ({ x: home.x - Math.sin(a) * r, y: home.y + h + me.extent.y, z: home.z + Math.cos(a) * r });
  if (f.fit === undefined || now % 10 === 0) f.fit = room(e, V.up(home, 1.5), me, spot, post ? 0 : FLY.near + me.extent.x) ?? f.fit ?? [0, 1.9];
  if (p && !(e.typeId === HAWK && held(e))) {
    if (now % 10 === 0) f.hid = clear(e.dimension, me.center, V.up(home, 1.5)) ? 0 : (f.hid ?? 0) + 10;
    if (V.dist(me.center, home) > FLY.lost || f.hid > FLY.hidden) return come(f, room(e, V.up(home, 1.5), me, spot, FLY.near + me.extent.x) ? spot(...f.fit) : V.up(home, 1));   // 1 and not 2: a mine is 2 high
  }
  if (e.typeId === HAWK && perch(f, home, now)) return;
  const goal = V.up(spot(...f.fit), Math.sin((now + f.slot) * 0.06) * 0.15), far = V.dist(me.center, goal), n = glide(f, goal, k.speed * (far > 6 ? FLY.hurry : 1), now, 0.09);
  if (n > 1 && Math.hypot(f.v.x, f.v.z) > 0.08) { f.turning = false; turnTo(f, deg(f.v)); return; }
  // beside you it looks where you look, but not at every move of your eyes
  const off = p && f.yaw !== undefined ? Math.abs(wrap(look - f.yaw)) : 0; f.turning = off > 60 || (f.turning && off > 8);
  turnTo(f, f.turning ? look : f.yaw ?? look, 7);
}
/** How far from you and how high there's room for it: closer and lower in a cave or a house. */
function room(e, head, me, spot, r) {
  for (const [far, h] of [[r, FLY.up], [r, 0.8], [1.2, FLY.up], [1.2, 0.8]]) { const at = spot(far, h); try { if (clear(e.dimension, head, at) && clear(e.dimension, at, V.up(at, me.extent.y + 0.3))) return [far, h]; } catch { return undefined; } }
  return undefined;
}
/** To you at once. */
function come(f, at) {
  if (f.e.typeId === HAWK) wing(f, true);
  f.e.teleport(V.up(at, -bodyOf(f.e).extent.y)); f.v = f.wall = f.land = undefined; f.hid = 0;
}

// ---- the hawk comes down ----
const tell = (e, event) => { try { e.triggerEvent(event); } catch { /* gone */ } };
/** Up or down (its two component groups: no gravity, or the game's). */
export function wing(f, up) { if (f.up !== up) { f.up = up; f.v = f.land = undefined; tell(f.e, up ? "mcrpg:take_off" : "mcrpg:land"); } }
/** You told it to sit, it's on a lead or in a boat: it stays down. */
export const held = (e) => !!e.getProperty("mcrpg:sits") || !!e.getComponent("minecraft:leashable")?.isLeashed || !!e.getComponent("minecraft:riding");
/** True: it's down or on its way down, and flying is over for this tick. */
function perch(f, home, now) {
  const { e } = f, l = e.location, sit = held(e), away = Math.hypot(l.x - home.x, l.z - home.z), high = Math.abs(l.y - home.y);
  if (f.up === undefined) wing(f, !e.isOnGround);
  if (!f.up) { if (sit || (away < FLY.perch && high < 5)) return true; wing(f, true); }
  const you = f.home && V.dist(f.home, home) > 1.5; if (!f.home || you) { f.home = { ...home }; f.quiet = now; }
  if (!sit && (away > FLY.perch || now - f.quiet < 40)) { f.land = undefined; return false; }   // you're on the move
  if (e.isOnGround) { wing(f, false); return true; }
  if (!f.land || now % 20 === 0) {
    const a = f.slot * Math.PI / 180, r = Math.min(1.8, f.fit[0]), x = sit ? l.x : home.x - Math.sin(a) * r, z = sit ? l.z : home.z + Math.cos(a) * r;
    const under = e.dimension.getBlockFromRay({ x, y: Math.max(l.y, home.y + 1) + 0.3, z }, { x: 0, y: -1, z: 0 }, { includePassableBlocks: false, includeLiquidBlocks: true, maxDistance: 24 });
    f.land = under && !under.block.isLiquid ? { x, y: under.block.location.y + 1, z } : undefined;   // shortcut: a slab counts as a whole block, it drops the last half by itself
  }
  if (!f.land) return false;
  const n = glide(f, V.up(f.land, bodyOf(e).extent.y), 0.28, now, 0.09);
  if (Math.hypot(f.v.x, f.v.z) > 0.04) turnTo(f, deg(f.v));
  if (n < 0.45) wing(f, false);
  return true;
}
