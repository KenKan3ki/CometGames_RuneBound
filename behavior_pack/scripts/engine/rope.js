// 0.69.0, the Vine Hook, only the sums: no game in here, so tools/t_hook.mjs can try them by themselves. vine_hook.js moves the player.
// The script swings a point of its own on the rope (gravity, rope, steering), and the player is nudged along with it. John tried it on his
// PS5 against a whole push every tick (test pack 1.1.3): this one is smooth, the other stuttered.
export const add = (a, b, k = 1) => ({ x: a.x + b.x * k, y: a.y + b.y * k, z: a.z + b.z * k }), dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
export const len = (a) => Math.hypot(a.x, a.y, a.z);
export const sub = (a, b) => add(a, b, -1);
export const mul = (a, k) => ({ x: a.x * k, y: a.y * k, z: a.z * k });
/** Blocks and ticks. 0.08, 0.98 and 0.91 are Minecraft's own gravity and air. */
export const G = 0.08, TOP = 1.2, PUMP = 0.012, TURN = 0.07, REEL = 0.08, GLIDE = 0.985, LOOSE = 0.5, CLIMB = 0.2, LAUNCH = 0.8;

/** What Minecraft makes of a speed in one tick, in the air. */
export const natural = (v) => ({ x: v.x * 0.91, y: (v.y - G) * 0.98, z: v.z * 0.91 });

/** One tick. s: { p, v, a: what the rope hangs from (none: flying on after letting go), rope: length now, want: length it goes to, least, most }.
 *  look: a unit vector. climb: 1 up the rope, -1 down. */
export function step(s, look, climb = 0) {
  if (climb) s = { ...s, want: Math.max(s.least, Math.min(s.most, Math.min(s.rope, s.want) - climb * CLIMB)) };
  let v = { ...s.v, y: s.a ? s.v.y - G : natural(s.v).y };   // no rope: up and down go as Minecraft has them
  // toward where he looks: the flat part of the speed turns, and on the way down it gains
  const flat = Math.hypot(look.x, look.z), lx = look.x / (flat || 1), lz = look.z / (flat || 1), speed = Math.hypot(v.x, v.z);
  if (flat > 0.1) {
    if (speed > 0.15) {
      const turn = Math.atan2(v.x * lz - v.z * lx, v.x * lx + v.z * lz), by = Math.abs(turn) > 2.2 ? 0 : Math.max(-TURN, Math.min(TURN, turn));   // looking back doesn't turn you round: you swing back
      const c = Math.cos(by), n = Math.sin(by);
      v = { x: v.x * c - v.z * n, y: v.y, z: v.x * n + v.z * c };
    }
    if (v.y < 0 && s.a) { v.x += lx * PUMP; v.z += lz * PUMP; }
  }
  if (!s.a) { v.x *= GLIDE; v.z *= GLIDE; }
  const before = v.x * v.x + v.z * v.z + s.v.y * s.v.y;   // the square of the speed, without this tick's gravity
  const most = len(v);
  if (most > TOP && s.a) v = mul(v, TOP / most);
  let p = add(s.p, v), rope = s.rope;
  if (s.a) {
    rope = Math.max(s.want, rope - 0.15 - (rope - s.want) * REEL);   // fast at first, soft at the end
    const out = sub(p, s.a), far = len(out);
    if (far > rope) {   // the rope is tight: back onto its circle, and the speed goes along it instead of out
      const u = mul(out, 1 / far), along = add(v, u, -dot(v, u)), now = len(along);
      p = add(s.a, u, rope);
      const kept = Math.sqrt(Math.max(0, before + 2 * G * (s.p.y - s.a.y - u.y * s.rope)));   // height for speed, like a pendulum; what the rope reels in costs none
      v = now > 1e-6 ? mul(along, Math.min(kept, now * 1.25, TOP) / now) : along;
    }
  }
  return { ...s, p, v, rope };
}

const NORMAL = { North: { x: 0, y: 0, z: -1 }, South: { x: 0, y: 0, z: 1 }, West: { x: -1, y: 0, z: 0 }, East: { x: 1, y: 0, z: 0 }, Up: { x: 0, y: 1, z: 0 }, Down: { x: 0, y: -1, z: 0 } };
/** The point doesn't go into a wall, it slides along it. ray(from, dir, far) gives the face it meets, or nothing. */
export function slide(was, s, ray) {
  for (const up of [0, -0.8]) {   // your middle, and your shins
    const d = sub(s.p, was), far = len(d);
    if (far < 1e-3) break;
    const n = NORMAL[ray({ ...was, y: was.y + up }, mul(d, 1 / far), far + 0.35)], into = n ? dot(d, n) : 0;
    if (into < 0) s = { ...s, p: add(s.p, n, -into), v: add(s.v, n, -Math.min(0, dot(s.v, n))) };
  }
  return s;
}
/** One tick of being pulled straight to a place: it eases in, then out near the end. k: ticks so far. */
export function pull(s, to, k) {
  const d = sub(to, s.p), far = len(d), v = mul(d, Math.min(far, 0.8, 0.35 + k * 0.15, 0.3 + far * 0.2) / (far || 1));
  return { ...s, p: add(s.p, v), v };
}

/** A speed that was measured, no faster than the rope ever goes: his place can jump a few blocks in one tick, and that must not become a push. */
export const sane = (v) => mul(v, Math.min(1, TOP / (len(v) || 1)));
/** Jumping off: on with your speed, and up. rise: how high your middle must get at least (0.8 is about 4 blocks, 1.2 about 8). */
export const launch = (v, rise = 0) => ({ x: v.x * 1.05, y: Math.min(TOP, Math.max(LAUNCH + Math.max(0, v.y) * 0.5, Math.sqrt(2 * G * Math.max(0, rise)) * 1.15)), z: v.z * 1.05 });

/** How the player follows: `real` is where he is by now (a few ticks old), `path` the last places of the point. Off the path: back to it, softly. */
export function off(path, real) {
  let best = path[0].p, v = path[0].v, d = len(sub(best, real));
  for (let i = 1; i < path.length; i++) {   // the nearest place on the line, not the nearest dot: at full speed the dots are more than a block apart
    const from = path[i - 1], way = sub(path[i].p, from.p), k = Math.max(0, Math.min(1, dot(sub(real, from.p), way) / (dot(way, way) || 1))), at = add(from.p, way, k), e = len(sub(at, real));
    if (e < d) { d = e; best = at; v = add(from.v, sub(path[i].v, from.v), k); }
  }
  return { d, by: sub(best, real), v };
}
/** The speed he should have now: the point's, and a little back to its path. */
export const aim = (next, o) => add(next, o.by, 0.15);
/** The push from one speed to the next: only what Minecraft's gravity and air took, and what the swing changes. */
export const nudge = (last, next) => sub(next, natural(last));
