// 0.17.0: how spells LOOK, so two spells of the same kind don't share one animation.
//
// Bolt trails: a bolt draws its path and head in one of these styles. A spell picks one with
// fx: { trail: "shards" } or style: "shards" in ctx.bolt. Without one, the element picks:
//   dots     the old glowing dots              spiral  two strands twisting round the path
//   shards   a thin bright spear, ice glints   halo    a round light that leaves rings behind it
//   comet    a big head, a wide tail, embers   zigzag  a jagged crackling line that flickers
//   wobble   wavers side to side, drips        smoke   a dark core in a cloud of curling wisps
//   rings    a ring of air every block         stream  a solid jet with droplets falling off it
//   seeds    a tumbling seed, leaves behind it spark   a four-point star with a short tail
//   beam     a long solid ray                  dart    a short quick streak
//   wisp     a wavering strand with a pale core   wake   0.72.0, for a bolt with a 3D model: a few motes well behind it, nothing on it
//
// Sword slashes: the sword version of a bolt or burst spell swings in one of these patterns
// (fx: { slash: "x" }): sweep, diagonal, rising, chop, x, combo, thrust, crescent, spin, flurry, zed.
//
// This file only uses ctx and fx helpers, never "@minecraft/server" directly.
import * as V from "./vec.js";
import * as FX from "./fx.js";

export const ELEMENT_TRAIL = {
  fire: "comet", frost: "shards", arcane: "spiral", storm: "zigzag", nature: "seeds", earth: "dart",
  holy: "halo", void: "spiral", wind: "rings", ender: "spiral", gold: "spark", poison: "wobble",
  water: "stream", shadow: "smoke",
};

const UP = { x: 0, y: 1, z: 0 };
const cross = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
/** Two unit vectors at right angles to `dir` (and to each other): the plane a ring or a spiral is drawn in. */
export function basis(dir) {
  let right = cross(dir, UP);
  if (V.len(right) < 0.05) right = { x: 1, y: 0, z: 0 };
  right = V.norm(right);
  return { right, up: V.norm(cross(right, dir)) };
}
const around = (p, b, a, r) => V.add(p, V.add(V.scale(b.right, Math.cos(a) * r), V.scale(b.up, Math.sin(a) * r)));
const rnd = (k = 1) => (Math.random() - 0.5) * 2 * k;

// ---------------------------------------------------------------- bolt trails

/**
 * Draw one tick of a bolt: the path from `from` along `dir` for `reach` blocks, then its head at `head`
 * (no head when it hit something this tick). `b` is the bolt (b.dim, b.el, b.size, b.travel, b.age).
 */
export function drawBolt(b, from, dir, reach, head) {
  const style = b.style, el = b.el, dim = b.dim, size = b.size;
  const t0 = b.travel;                  // blocks flown before this tick (keeps spirals and waves continuous)
  const g = (p, o) => FX.glow(dim, p, el, o);
  const along = (d) => V.add(from, V.scale(dir, d));
  const bs = style === "dots" || style === "dart" || style === "beam" ? undefined : basis(dir);
  switch (style) {
    case "spiral": {
      for (let d = 0; d < reach; d += 0.22) {
        const a = (t0 + d) * 5.2, p = along(d);
        g(around(p, bs, a, 0.22), { which: "trail", size: size * 0.5, life: 0.35 });
        g(around(p, bs, a + Math.PI, 0.22), { size: size * 0.45, life: 0.3 });
      }
      if (head) g(head, { size: size * 0.9, life: 0.1 });
      break;
    }
    case "shards": {
      // a thin spear: a bright tight line behind the head, glints of ice that hang in the air
      for (let d = 0; d < reach; d += 0.5) if (Math.random() < 0.55)
        g(V.add(along(d), V.scale(V.add(bs.right, bs.up), rnd(0.12))), { which: "trail", size: size * 0.35, life: 0.6 });
      if (head) {
        for (let k = 0; k < 5; k++) g(V.sub(head, V.scale(dir, k * 0.18)), { size: size * (0.75 - k * 0.11), life: 0.08 });
        if (b.age % 3 === 0) FX.burst(dim, head, el, { count: 2, speed: 0.6, size: 0.05, life: 0.5, gravity: -4 });
      }
      break;
    }
    case "halo": {
      // a soft round light; every ~1.3 blocks it leaves a ring that hangs for a moment
      for (let d = 0; d < reach; d += 0.45) {
        g(along(d), { which: "trail", size: size * 0.35, life: 0.4 });
        const at = t0 + d;
        if (Math.floor(at / 1.3) !== Math.floor((at - 0.45) / 1.3))
          for (let k = 0; k < 10; k++) g(around(along(d), bs, k * Math.PI / 5, 0.38), { size: 0.08, life: 0.5 });
      }
      if (head) { g(head, { size: size * 1.3, life: 0.1 }); g(head, { which: "trail", size: size * 2, life: 0.06 }); }
      break;
    }
    case "comet": {
      for (let d = 0; d < reach; d += 0.3) {
        g(V.add(along(d), V.scale(bs.up, rnd(0.08))), { which: "trail", size: size * 0.95, life: 0.45 });
        if (Math.random() < 0.25) FX.burst(dim, along(d), el, { count: 1, speed: 0.8, size: 0.06, life: 0.6, gravity: -3 });
      }
      if (head) { g(head, { size: size * 1.5, life: 0.1 }); g(V.sub(head, V.scale(dir, 0.25)), { size: size * 1.2, life: 0.1 }); }
      break;
    }
    case "zigzag": {
      // a jagged line: kinks every half block, drawn as short straight streaks between them
      let prev = from;
      for (let d = 0.5; d <= reach + 0.01; d += 0.5) {
        const p = d >= reach - 0.01 ? along(reach) : V.add(along(d), V.add(V.scale(bs.right, rnd(0.25)), V.scale(bs.up, rnd(0.25))));
        const seg = V.sub(p, prev), n = Math.max(1, Math.round(V.len(seg) / 0.15));
        for (let i = 1; i <= n; i++) g(V.add(prev, V.scale(seg, i / n)), { which: i % 2 ? "trail" : "core", size: size * 0.4, life: 0.18 });
        prev = p;
      }
      if (head) { g(head, { size: size * (0.8 + Math.random() * 0.8), life: 0.08 }); if (Math.random() < 0.4) FX.burst(dim, head, el, { count: 3, speed: 3, size: 0.05, life: 0.15 }); }
      break;
    }
    case "wobble": {
      for (let d = 0; d < reach; d += 0.3) {
        const s = Math.sin((t0 + d) * 3) * 0.28;
        g(V.add(along(d), V.scale(bs.right, s)), { which: "trail", size: size * 0.55, life: 0.35 });
        if (Math.random() < 0.12) FX.burst(dim, V.add(along(d), V.scale(bs.right, s)), el, { count: 1, speed: 0.2, size: 0.07, life: 0.7, gravity: -6 });
      }
      if (head) g(V.add(head, V.scale(bs.right, Math.sin((t0 + reach) * 3) * 0.28)), { size, life: 0.1 });
      break;
    }
    case "smoke": {
      // 0.18.0: real smoke puffs in the element's dark tone
      if (b.age % 2 === 0) FX.smoke(dim, from, el, { which: "trail", count: 2, size: size * 0.7, life: 0.8, speed: 0.4, gravity: 0.4, radius: 0.1 });
      if (head) {
        g(head, { size: size * 0.8, life: 0.1 });
        for (let k = 0; k < 3; k++) g(around(head, bs, b.age * 1.3 + k * 2.1, 0.32), { which: "trail", size: 0.1, life: 0.3 });
        if (b.age % 2 === 0) FX.swirl(dim, head, el, { radius: 0.3, count: 3, size: 0.12, life: 0.5, speed: 2, gravity: 0.3 });
      }
      break;
    }
    case "rings": {
      for (let d = 0; d < reach; d += 0.5) {
        const at = t0 + d;
        if (Math.floor(at) !== Math.floor(at - 0.5)) {
          const r = 0.22 + Math.min(0.3, at * 0.02);
          for (let k = 0; k < 10; k++) g(around(along(d), bs, k * Math.PI / 5 + at, r), { which: "trail", size: 0.09, life: 0.35 });
        }
      }
      if (head) g(head, { size: size * 0.7, life: 0.1 });
      break;
    }
    case "stream": {
      for (let d = 0; d < reach; d += 0.15) g(along(d), { which: d % 0.45 < 0.15 ? "core" : "trail", size: size * 0.55, life: 0.3 });
      for (let d = 0; d < reach; d += 0.6) if (Math.random() < 0.4) FX.burst(dim, along(d), el, { count: 1, speed: 0.5, size: 0.06, life: 0.8, gravity: -8 });
      if (head) g(head, { size: size * 1.1, life: 0.1 });
      break;
    }
    case "seeds": {
      for (let d = 0; d < reach; d += 0.7) if (Math.random() < 0.6) g(V.add(along(d), V.scale(bs.up, rnd(0.15))), { which: "trail", size: 0.09, life: 0.9 });
      if (head) {
        const a = b.age * 1.7;
        g(around(head, bs, a, 0.12), { size: size * 0.55, life: 0.08 });
        g(around(head, bs, a + Math.PI, 0.12), { which: "trail", size: size * 0.55, life: 0.08 });
      }
      break;
    }
    case "spark": {
      for (let d = 0; d < reach; d += 0.4) g(along(d), { which: "trail", size: size * 0.3, life: 0.2 });
      if (head) {
        const tw = 0.18 + (b.age % 2) * 0.08;
        g(head, { size: size * 0.8, life: 0.08 });
        for (const v of [bs.right, bs.up]) { g(V.add(head, V.scale(v, tw)), { size: 0.06, life: 0.08 }); g(V.sub(head, V.scale(v, tw)), { size: 0.06, life: 0.08 }); }
      }
      break;
    }
    case "beam": {
      for (let d = 0; d < reach; d += 0.12) g(along(d), { which: "trail", size: size * 0.6, life: 0.6 });
      for (let d = 0; d < reach; d += 0.24) g(along(d), { size: size * 0.3, life: 0.4 });
      if (head) g(head, { size: size * 1.4, life: 0.1 });
      break;
    }
    case "dart": {
      for (let d = Math.max(0, reach - 1.2); d < reach; d += 0.15) g(along(d), { which: "trail", size: size * 0.45, life: 0.12 });
      if (head) g(head, { size: size * 0.8, life: 0.08 });
      break;
    }
    case "wake": {
      // The game shows a model gliding to where the script put it, so it is seen a little late: the motes go where the bolt was two ticks ago. You look
      // at your own bolt from behind, through its trail, so they fly round it, wider than the model, and leave the middle open. None right in front of
      // your eyes. o.mote: their shape. o.tint: another element's colours.
      const { mote, tint } = b.o ?? {}, was = (b.was ??= []), e2 = tint && !b.ctx?.mod?.element ? FX.elementOf(tint) : el;
      was.push({ from, dir, reach, t0, bs });
      const s = was.length > 2 ? was.shift() : undefined;
      if (s) for (let d = 0; d < s.reach; d += 0.85) {
        const at = s.t0 + d;
        if (at > 2.5) FX.glow(dim, around(V.add(s.from, V.scale(s.dir, d)), s.bs, at * 2.4, 0.5), e2, { which: "trail", size: size * 0.45, life: 0.25, ...(mote ? { shape: mote } : {}) });
      }
      break;
    }
    case "wisp": {
      for (let d = 0; d < reach; d += 0.2) {
        const a = (t0 + d) * 2.4, w = 0.18 * Math.sin((t0 + d) * 1.3);
        g(V.add(along(d), V.add(V.scale(bs.right, Math.cos(a) * w), V.scale(bs.up, Math.sin(a) * w))), { which: "trail", size: size * 0.45, life: 0.5 });
      }
      if (head) { g(head, { size: size * 0.9, life: 0.1 }); g(head, { color: [1, 0.85, 0.85], size: size * 0.4, life: 0.1 }); }
      break;
    }
    default: {
      for (let d = 0.35; d < reach; d += 0.35) g(along(d), { which: "trail", size: size * 0.6, life: 0.25 });
      if (head) g(head, { size, life: 0.1 });
    }
  }
}

/** The extra flourish where a bolt lands, on top of the usual burst. */
export function boltImpact(b, at, dir) {
  const { dim, el, style } = b;
  const bs = basis(dir);
  switch (style) {
    case "shards": FX.shard(dim, at, el, { count: 10, speed: 3, size: 0.1, life: 0.8 }); break;
    case "halo":
      for (let k = 0; k < 3; k++) FX.ring(dim, V.up(at, -0.4 + k * 0.5), el, { radius: 0.3, count: 16, speed: 1.5 + k, size: 0.1, life: 0.5, which: "core" });
      FX.rise(dim, at, el, { radius: 0.4, count: 8, size: 0.1, life: 0.9, speed: 2 });
      break;
    case "comet": FX.ring(dim, V.up(at, -0.3), el, { radius: 0.3, count: 22, speed: 4, size: 0.16, life: 0.4 }); FX.burst(dim, at, el, { count: 8, speed: 2, size: 0.08, life: 0.9, gravity: -6 }); FX.smoke(dim, at, el, { count: 7, size: 0.22, speed: 2.4, life: 1.1, radius: 0.3, color: [0.4, 0.38, 0.37] }); break;
    case "zigzag":
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2 + Math.random(), end = around(at, bs, a, 0.9 + Math.random() * 0.6);
        for (let t = 0; t <= 1; t += 0.2) FX.glow(dim, V.add(V.add(at, V.scale(V.sub(end, at), t)), { x: rnd(0.08), y: rnd(0.08), z: rnd(0.08) }), el, { size: 0.08, life: 0.15 });
      }
      break;
    case "wobble": FX.burst(dim, at, el, { count: 12, speed: 1.5, size: 0.1, life: 0.9, gravity: -7 }); break;
    case "smoke": FX.smoke(dim, at, el, { which: "trail", count: 8, size: 0.2, life: 1, speed: 2, gravity: 0.5, radius: 0.3 }); FX.swirl(dim, at, el, { radius: 0.6, count: 6, size: 0.12, life: 0.6, speed: 1.2, gravity: 0.6 }); break;
    case "rings": for (let k = 0; k < 2; k++) FX.ring(dim, at, el, { radius: 0.2, count: 18, speed: 3 + k * 2, size: 0.1, life: 0.35 }); break;
    case "stream": FX.burst(dim, at, el, { count: 14, speed: 2.2, size: 0.08, life: 0.7, gravity: -9 }); break;
    case "seeds": FX.burst(dim, at, el, { count: 8, speed: 1.6, size: 0.09, life: 1, gravity: -2 }); break;
    case "spark": for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; for (let r = 0.2; r <= 0.8; r += 0.2) FX.glow(dim, around(at, bs, a, r * (k % 2 ? 0.6 : 1)), el, { size: 0.07, life: 0.25 }); } break;
    case "wake": case "spiral": for (let k = 0; k < 12; k++) FX.glow(dim, around(at, bs, k * 0.9, 0.7 - k * 0.05), el, { which: "trail", size: 0.08, life: 0.3 }); break;
    case "beam": FX.ring(dim, at, el, { radius: 0.1, count: 20, speed: 3, size: 0.12, life: 0.3, which: "core" }); break;
    case "wisp": FX.swirl(dim, at, el, { radius: 0.4, count: 8, size: 0.1, life: 0.6, speed: 2.5, gravity: 1.2 }); break;
    default: break;
  }
}

// ---------------------------------------------------------------- sword slashes

/**
 * One arc in front of the caster, swept from angle `from` to `to` (degrees, 0 = straight ahead) over `ticks`.
 * tilt turns the arc's plane: 0 = flat, 45 = diagonal, 90 = upright. `push` moves the arc forward as it sweeps.
 */
function arc(ctx, el, o) {
  const me = V.up(o.center, o.height ?? 1.1), fwd = o.fwd;
  const right = V.rotY(fwd, 90), t = (o.tilt ?? 0) * Math.PI / 180;
  const side = V.add(V.scale(right, Math.cos(t)), V.scale(UP, Math.sin(t)));
  const r = o.r, ticks = Math.max(1, o.ticks ?? 3), step = o.step ?? 7, span = o.to - o.from;
  const n = Math.max(2, Math.ceil(Math.abs(span) / step));
  for (let tk = 0; tk < ticks; tk++) ctx.later((o.delay ?? 0) + tk, () => {
    for (let i = Math.floor(n * tk / ticks); i <= Math.floor(n * (tk + 1) / ticks); i++) {
      const a = (o.from + span * i / n) * Math.PI / 180, rr = r + (o.push ?? 0) * (i / n);
      const p = V.add(me, V.add(V.scale(fwd, Math.cos(a) * rr), V.scale(side, Math.sin(a) * rr)));
      ctx.glow(p, el, { size: o.size ?? 0.3, life: o.life ?? 0.25 });
      ctx.glow(V.add(me, V.add(V.scale(fwd, Math.cos(a) * rr * 0.82), V.scale(side, Math.sin(a) * rr * 0.82))), el, { which: "trail", size: (o.size ?? 0.3) * 0.6, life: (o.life ?? 0.25) * 0.8 });
    }
  });
}

/** Swing the sword pattern `kind` in front of the caster, `reach` blocks long. Returns how many ticks it takes. */
export function slash(ctx, el, kind, reach) {
  const base = { center: ctx.center, fwd: ctx.flatDir }, r = reach * 0.6;
  const sw = (o) => arc(ctx, el, { ...base, r, ...o });
  switch (kind) {
    case "diagonal": sw({ tilt: 48, from: 62, to: -62, ticks: 3 }); return 3;
    case "rising": sw({ tilt: -50, from: 62, to: -62, ticks: 3, height: 0.9 }); return 3;
    case "chop":
      sw({ tilt: 90, from: 70, to: -35, ticks: 3, r: r * 0.95 });
      ctx.later(3, () => ctx.wave(V.add(ctx.center, V.scale(ctx.flatDir, r * 0.9)), el, { radius: 0.2, count: 18, speed: 4, size: 0.14, life: 0.3 }));
      return 4;
    case "x": sw({ tilt: 48, from: 62, to: -62, ticks: 2 }); sw({ tilt: -48, from: 62, to: -62, ticks: 2, delay: 3 }); return 5;
    case "combo":
      sw({ tilt: 45, from: 60, to: -60, ticks: 2 });
      sw({ tilt: -45, from: -60, to: 60, ticks: 2, delay: 3 });
      sw({ tilt: 0, from: -70, to: 70, ticks: 2, delay: 6, r: r * 1.1 });
      return 8;
    case "thrust": {
      const me = V.up(ctx.center, 1.1), f = ctx.flatDir;
      for (let k = 0; k < 3; k++) ctx.later(k, () => {
        for (let d = 0.6 + k * reach / 3; d <= (k + 1) * reach / 3 + 0.6; d += 0.2) ctx.glow(V.add(me, V.scale(f, d)), el, { size: 0.26 - k * 0.04, life: 0.3 });
      });
      ctx.later(3, () => { const tip = V.add(me, V.scale(f, reach + 0.4)); const b = basis(f); for (let k = 0; k < 12; k++) ctx.glow(around(tip, b, k * Math.PI / 6, 0.45), el, { which: "trail", size: 0.1, life: 0.3 }); });
      return 4;
    }
    case "crescent": sw({ tilt: 0, from: -75, to: 75, ticks: 4, r: 1.2, push: reach - 1, size: 0.34, life: 0.3 }); return 4;
    case "cleave": sw({ tilt: 8, from: -100, to: 100, ticks: 3, step: 9, r: r * 0.85, size: 0.34, life: 0.3 }); return 3;
    case "trail": sw({ tilt: 35, from: 58, to: -50, ticks: 3, step: 12, height: 0.95, size: 0.15, life: 0.35 }); return 3;   // 0.60.0: an imbued weapon (imbue.js)
    case "spin": sw({ tilt: 0, from: 0, to: 360, ticks: 4, step: 9, r: r * 0.9 }); return 4;
    case "flurry":
      [30, -40, 10, -15, 55].forEach((tilt, k) => sw({ tilt, from: k % 2 ? -50 : 50, to: k % 2 ? 50 : -50, ticks: 1, delay: k * 2, r: r * (0.75 + 0.1 * (k % 3)), size: 0.22 }));
      return 9;
    case "zed":
      sw({ tilt: 0, from: 55, to: -55, ticks: 1, height: 1.6 });
      sw({ tilt: 55, from: -55, to: 55, ticks: 1, delay: 2 });
      sw({ tilt: 0, from: 55, to: -55, ticks: 1, height: 0.55, delay: 4 });
      return 5;
    default: sw({ tilt: 0, from: -56, to: 56, ticks: 3, step: 8 }); return 3;
  }
}
