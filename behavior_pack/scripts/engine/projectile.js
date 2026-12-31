// Moving bolts. A bolt travels a little every tick, checks for a hit along each step,
// and can steer toward a target (Homing). One shared timer moves every bolt in the world.
import { system } from "@minecraft/server";
import * as V from "./vec.js";
import * as FX from "./fx.js";
import { ELEMENT_TRAIL, boltImpact, drawBolt } from "./looks.js";
import { spawnModel } from "./models.js";

/** @type {Set<any>} */
const bolts = new Set();
let loop;

/**
 * Launch a bolt. Returns a promise of what it hit (for "On Hit"), or undefined if it fizzled.
 * Options (all optional):
 *   element   "fire" | "frost" | "arcane"... picks the colours and sounds (see fx.js)
 *   speed     blocks per tick (default 1.5)
 *   range     blocks before it fizzles (default ctx.range)
 *   radius    how close to a mob counts as a hit (default 0.5)
 *   size      size of the glowing head (default 0.22)
 *   gravity   blocks per tick² pulled down (0 = flies straight)
 *   homing    degrees it can turn per tick toward a mob (default ctx.homing, set by the Homing rune)
 *   hits      what happens to a mob it hits: { damage, burn, slow: [ticks, level], knock, up }
 *   onHit(hit, ctx)  extra effects where it lands (hit has point, and entity or block)
 *   shake     shake the caster's camera on a hit (true or an intensity)
 *   from, dir start point and direction (default the ctx's)
 *   pierce    how many mobs it passes through before stopping (Pierce rune adds more)
 *   model     0.20.0: a 3D model that flies with it ("fire_charge", "ice_lance"... see models.js); modelScale
 *   style     0.17.0: how it looks in flight ("spiral", "shards", "halo"... see looks.js); default by element
 * Runes change bolts through ctx.mod: speedMult, rangeMult, pierce, bounces (Ricochet), forks (Fork),
 * skyfall (falls from above the target), orbit (circles you first), element (Chaos).
 * @param {any} ctx
 * @param {any} o
 */
export function launch(ctx, o = {}) {
  const m = ctx.mod ?? {};
  const elName = ctx.el ? ctx.el(o.element) : o.element;
  const el = FX.elementOf(elName);
  // A rune that changes the element (Chaos) also changes the look, unless the spell picked one.
  const style = (m.element ? undefined : o.style) ?? ELEMENT_TRAIL[typeof elName === "string" ? elName : FX.elementName(el)] ?? "dots";
  const speed = (o.speed ?? 1.5) * (m.speedMult ?? 1) * (ctx.speedMult ?? 1);
  let from = o.from ?? ctx.origin, dir = V.norm(o.dir ?? ctx.dir);
  let range = o.range != null ? o.range * (m.rangeMult ?? 1) : ctx.range; // ctx.range already has Far Reach
  if (m.skyfall && !o.child) {
    // Skyfall: the bolt drops from high above whatever you aim at.
    const target = ctx.nearestInFront?.(range, 0.85);
    const at = target ? V.up(target.location, 0.5) : ctx.ray(range).point;
    from = V.up(at, 14); dir = { x: 0, y: -1, z: 0 }; range = 18;
    FX.ring(ctx.dim, V.up(at, 0.1), el, { radius: 1.2, count: 16, speed: 0.2, size: 0.12, life: 0.8 });
  }
  const l = ctx.landLater();
  const b = {
    ctx, o, el, l, style, dim: ctx.dim, size: o.size ?? 0.22, travel: 0,
    pos: m.skyfall && !o.child ? from : V.add(from, V.scale(dir, o.child ? 0 : 0.6)),
    vel: V.scale(dir, speed),
    speed,
    left: range,
    turn: (o.homing ?? ctx.homing ?? 0) + (m.homing ?? 0),   // the Homing rune adds to a bolt that already bends a little
    target: undefined,
    age: 0,
    pierce: (o.pierce ?? 0) + (o.child ? 0 : m.pierce ?? 0),
    bounces: o.child ? 0 : m.bounces ?? 0,
    forks: o.child ? 0 : m.forks ?? 0,
    orbit: !o.child && m.orbit ? 60 : 0,
    skip: new Set(o.skip ?? []),
  };
  // Cast feedback: a puff at the hand and the element's cast sound.
  if (!o.child) {
    FX.burst(ctx.dim, b.pos, el, style === "wake" ? { count: 3, speed: 1.5, size: 0.05, life: 0.2 } : { count: 6, speed: 1.5, size: 0.1, life: 0.25 });
    FX.sound(ctx.dim, o.castSound ?? el.cast, from);
  }
  if (o.model) b.model = spawnModel(ctx.dim, o.model, b.pos, { dir, scale: o.modelScale });
  bolts.add(b);
  step(b); // first step right away, so it leaves the hand on the tick it's cast
  if (bolts.size && loop === undefined) loop = system.runInterval(tickAll, 1);
  return l.promise;
}

/** The shared timer: move every bolt one step, and stop the timer when none are left. */
function tickAll() {
  for (const b of bolts) step(b);
  if (!bolts.size && loop !== undefined) { system.clearRun(loop); loop = undefined; }
}

/** Remove a bolt (and its 3D model) and settle its promise with what it hit, if anything. */
function end(b, hit) {
  bolts.delete(b);
  b.model?.remove();
  if (hit) b.l.land(hit);
  b.l.done();
}

/** Pick a mob to chase: roughly ahead of the bolt, within 24 blocks. */
function acquire(b) {
  const { ctx } = b, dir = V.norm(b.vel);
  let best, bestScore = -Infinity;
  for (const e of ctx.mobsNear(b.pos, 24)) {
    if (b.skip.has(e.id)) continue;
    const to = V.sub(V.up(e.location, 0.9), b.pos), d = V.len(to) || 1;
    const facing = V.dot(V.scale(to, 1 / d), dir);
    if (facing < 0.5) continue;
    const score = facing * 2 - d / 24; // prefer what's ahead, then what's close
    if (score > bestScore) { best = e; bestScore = score; }
  }
  return best;
}

/** Turn `dir` toward `to` by at most `deg` degrees. Both unit vectors. */
function turnToward(dir, to, deg) {
  const angle = Math.acos(Math.max(-1, Math.min(1, V.dot(dir, to)))) * 180 / Math.PI;
  if (angle <= deg || angle < 0.01) return to;
  const t = deg / angle;
  return V.norm(V.add(V.scale(dir, 1 - t), V.scale(to, t)));
}

/** The closest mob whose body is within `radius` of the segment a→b, and how far along it is. */
function mobOnSegment(ctx, a, bPt, radius, skip) {
  const seg = V.sub(bPt, a), segLen = V.len(seg) || 1, u = V.scale(seg, 1 / segLen);
  const mid = V.add(a, V.scale(seg, 0.5));
  let best, bestAlong = Infinity;
  for (const e of ctx.mobsNear(mid, segLen / 2 + radius + 2)) {
    if (skip?.has(e.id)) continue;
    // check the body at two heights so small and tall mobs both get hit
    for (const h of [0.4, 1.2]) {
      const c = V.up(e.location, h);
      const along = Math.max(0, Math.min(segLen, V.dot(V.sub(c, a), u)));
      const near = V.add(a, V.scale(u, along));
      if (V.dist(near, c) <= radius + 0.3 && along < bestAlong) { best = e; bestAlong = along; }
    }
  }
  return best ? { entity: best, dist: bestAlong } : undefined;
}

/** One tick of flight: steer (Homing), fall (gravity), check the path for a mob or block, draw the trail. */
function step(b) {
  const { ctx, o, el } = b;
  try {
    if (!ctx.player.isValid) return end(b);
    b.age++;

    // Homing: lock on to a mob ahead and turn toward it a little each tick.
    if (b.turn > 0) {
      if (!b.target?.isValid) b.target = acquire(b);
      if (b.target) {
        const to = V.norm(V.sub(V.up(b.target.location, 0.9), b.pos));
        b.vel = V.scale(turnToward(V.norm(b.vel), to, b.turn), b.speed);
      }
    }
    if (o.gravity) b.vel = V.add(b.vel, { x: 0, y: -o.gravity, z: 0 });

    // Orbit: circle the caster for 3 seconds, then fly where they're looking.
    if (b.orbit > 0) {
      b.orbit--;
      const p = ctx.player, a = b.age * 24 * Math.PI / 180;
      const next = V.add(p.location, { x: Math.cos(a) * 1.8, y: 1.2, z: Math.sin(a) * 1.8 });
      const mob = mobOnSegment(ctx, b.pos, next, o.radius ?? 0.5, b.skip);
      FX.glow(ctx.dim, next, el, { size: o.size ?? 0.22, life: 0.12 });
      if (mob) return impact(b, { entity: mob.entity, point: next, dist: 0 }, V.norm(V.sub(next, b.pos)));
      b.pos = next;
      b.model?.move(next, { x: -Math.sin(a), y: 0, z: Math.cos(a) });
      if (!b.orbit) { b.vel = V.scale(p.getViewDirection(), b.speed); b.pos = V.add(p.getHeadLocation(), V.scale(p.getViewDirection(), 0.8)); }
      return;
    }

    const stepLen = Math.min(V.len(b.vel), b.left);
    const dir = V.norm(b.vel);
    const next = V.add(b.pos, V.scale(dir, stepLen));

    // What's in the way this step: a block (ray) or a mob (ray plus a fat check around the path).
    let ray = ctx.ray(stepLen, b.pos, dir), hit;
    if (ray.entity && !ctx.isFoe(ray.entity)) ray = ctx.wall(stepLen, b.pos, dir) ?? {};   // it flies past your party, your pets and minions
    if (ray.block) hit = { block: ray.block, point: ray.point, dist: ray.dist, face: ray.face };
    const mob = ray.entity && !b.skip.has(ray.entity.id) ? { entity: ray.entity, dist: ray.dist } : mobOnSegment(ctx, b.pos, next, o.radius ?? 0.5, b.skip);
    if (mob && (!hit || mob.dist <= hit.dist)) hit = { entity: mob.entity, point: V.add(b.pos, V.scale(dir, mob.dist)), dist: mob.dist };

    // Trail and head, in the bolt's style (looks.js).
    const reach = hit ? hit.dist : stepLen;
    b.dim = ctx.dim;
    drawBolt(b, b.pos, dir, reach, hit ? undefined : next);
    b.travel += reach;

    if (hit) return impact(b, hit, dir);

    b.pos = next;
    b.model?.move(next, dir);
    b.left -= stepLen;
    if (b.left <= 0.01) {
      // Out of range: a small fizzle where it ends.
      FX.burst(ctx.dim, b.pos, el, { count: 5, speed: 1, size: 0.08, life: 0.3 });
      if (o.onEnd) o.onEnd(b.pos, ctx);
      return end(b);
    }
  } catch (e) {
    console.warn(`[spellbook] bolt: ${e}`);
    end(b);
  }
}

const NORMALS = { Up: { x: 0, y: 1, z: 0 }, Down: { x: 0, y: -1, z: 0 }, North: { x: 0, y: 0, z: -1 },
  South: { x: 0, y: 0, z: 1 }, East: { x: 1, y: 0, z: 0 }, West: { x: -1, y: 0, z: 0 } };

/** The bolt hit something: Ricochet bounces, Fork splits, Pierce carries on; otherwise burst, apply hits and end. */
function impact(b, hit, dir) {
  const { ctx, o, el } = b;
  const at = hit.point;
  // Ricochet: bounce off blocks.
  if (hit.block && b.bounces > 0 && NORMALS[hit.face]) {
    b.bounces--;
    const n = NORMALS[hit.face], v = V.norm(b.vel);
    b.vel = V.scale(V.sub(v, V.scale(n, 2 * V.dot(v, n))), b.speed);
    b.pos = V.add(at, V.scale(n, 0.15));
    b.left = Math.max(b.left - hit.dist, 4);
    FX.burst(ctx.dim, at, el, { count: 6, speed: 2, size: 0.1, life: 0.3 });
    FX.sound(ctx.dim, "random.click", at);
    return;
  }
  FX.burst(ctx.dim, at, el, { count: o.burstCount ?? 14, speed: 3.5, size: 0.14, life: 0.45 });
  FX.glow(ctx.dim, at, el, { size: (o.size ?? 0.22) * 2.2, life: 0.15 });
  boltImpact(b, at, dir);
  FX.sound(ctx.dim, o.hitSound ?? el.hit, at);
  if (hit.entity && o.hits) ctx.apply(hit.entity, o.hits, dir, el);
  if (o.onHit) { try { o.onHit(hit, ctx, dir); } catch (e) { console.warn(`[spellbook] bolt onHit: ${e}`); } }
  if (o.shake && (hit.entity || o.shakeOnBlocks)) FX.shake(ctx.player, typeof o.shake === "number" ? o.shake : 0.12, 0.15);
  const result = hit.entity ? { entity: hit.entity, point: at } : { block: hit.block, point: at };
  // Fork: two smaller bolts fly on from a mob it hits.
  if (hit.entity && b.forks > 0) {
    b.forks--;
    const sub = ctx.with({ mod: { ...ctx.mod, sure: true } });
    for (const a of [-35, 35]) launch(sub, { ...o, child: true, from: at, dir: V.rotY(dir, a), range: 10,
      hits: o.hits ? { ...o.hits, damage: (o.hits.damage ?? 0) * 0.6 } : undefined, skip: [hit.entity.id], onHit: undefined });
  }
  // Pierce: keep flying through the mob.
  if (hit.entity && b.pierce > 0) {
    b.pierce--;
    b.skip.add(hit.entity.id);
    b.l.land(result);
    b.pos = at;
    b.left -= hit.dist;
    if (b.left > 0.1) return;
  }
  end(b, result);
}
