// RunePunk: what a carved rune looks like, one function per moment. The particles are resource_pack/particles/runepunk_*.json.
// John, Dec 31: "particles shouldn't always be active, imagine if theres 100s of them near". So a machine shows something when something happens to it (1 to 3, 6 to 8, 10, 11, 17 to 19).
// The moments that go on (4, 5, 9, 12 to 16, 20) ask room() first: only near a player, and a few a second for each player, however many machines there are.
// Any color works: an element's name, one of GLOW, or [r, g, b]. Every particle a moment needs is in here; sounds stay with the caller.
import { MolangVariableMap, system } from "@minecraft/server";
import { ELEMENTS } from "./fx.js";
import { st } from "./state.js";

/** The glow says where the power comes from (style guide). */
export const GLOW = { amethyst: [0.69, 0.49, 0.94], mana: [0.36, 0.53, 0.93], spirit: [0.18, 0.79, 0.8], heat: [1, 0.54, 0.14], cold: [0.56, 0.82, 1], lamp: [1, 0.82, 0.29], wrong: [0.94, 0.35, 0.31] };
/** A person's own power glows in their class's color (style guide). */
export const CLASS_GLOW = { mage: GLOW.amethyst, fighter: [0.94, 0.35, 0.31], vanguard: GLOW.mana, barbarian: [1, 0.48, 0.16], ranger: [0.44, 0.82, 0.35], rogue: [0.72, 0.76, 0.86], cleric: GLOW.lamp, bard: [0.9, 0.36, 0.78], summoner: GLOW.spirit, necromancer: [0.9, 0.86, 0.75] };
/** The eight work signs, in the order of the rows in runepunk_signs.png. */
export const SIGNS = ["Lift", "Push", "Turn", "Heat", "Light", "Hold", "Call", "Guard"];
const STONE = [0.62, 0.64, 0.62], UP = { x: 0, y: 1, z: 0 };
// Every variable the files read. All are always set, because Minecraft logs a warning for one that isn't.
const ZERO = { size: 0.5, life: 1, count: 1, speed: 0, radius: 0.1, gravity: 0, sign: 0, mix: 1, nx: 0, ny: 0, nz: 1, dx: 1, dy: 0, dz: 0, len: 1, time: 1, alpha: 1, flicker: 0 };
const colorOf = (c) => (Array.isArray(c) ? c : GLOW[c] ?? ELEMENTS[c]?.trail ?? GLOW.amethyst);
const at = (a, d, k) => ({ x: a.x + d.x * k, y: a.y + d.y * k, z: a.z + d.z * k });

/** NEAR: blocks. ROOM: how many times a second the moments that go on may show for one player, all machines together. */
export const NEAR = 12, ROOM = 10;
/** Is somebody near enough to see it, with room left this second? */
function room(dim, loc) {
  let player; try { player = dim.getPlayers({ location: loc, maxDistance: NEAR, closest: 1 })[0]; } catch { /* unloaded */ }
  if (!player) return false;
  const s = st(player), now = system.currentTick;
  if (!s.runeFx || now - s.runeFx.t >= 20) s.runeFx = { t: now, n: 0 };
  return s.runeFx.n++ < ROOM;
}

/** loc: the middle of the sign, on the block's side. o: color, sign ("Lift"), face (which way that side looks), size (1 = a whole block), body (color of the material). */
function set(dim, loc, o) {
  const n = o.face ?? { x: 0, y: 0, z: 1 }, k = o.size ?? 1, color = colorOf(o.color), base = { sign: Math.max(0, SIGNS.indexOf(o.sign)), nx: n.x, ny: n.y, nz: n.z };
  const put = (id, p, v, c = color) => {
    const m = new MolangVariableMap(), all = { ...ZERO, ...base, ...v }; m.setColorRGB("variable.color", { red: c[0], green: c[1], blue: c[2] });
    for (const name of Object.keys(all)) m.setFloat(`variable.${name}`, all[name]);
    try { dim.spawnParticle(`mcrpg:rp_${id}`, p, m); } catch { /* unloaded chunk */ }
  };
  return { put, k, out: (d) => at(loc, n, d), body: o.body ?? STONE };
}

/** A place in front of a player, low enough to leave the crosshair free in first person. */
export function inFront(player, far = 1.3) { const l = player.location, d = player.getViewDirection(), k = far / (Math.hypot(d.x, d.z) || 1); return { x: l.x + d.x * k, y: l.y + 0.75, z: l.z + d.z * k }; }

// ---- a rune's life
/** 1. One hit of the chisel. Call it for every hit. */
export function carve(dim, loc, o = {}) { const { put, out, body } = set(dim, loc, o); put("chips", out(0.02), { count: 5, size: 0.12, speed: 2.1, life: 0.9, radius: 0.05, gravity: -9 }, body); put("sparks", out(0.02), { count: 4, size: 0.12, speed: 2.3, life: 0.35, radius: 0.03, gravity: -3 }); }
/** 2. The light runs along the cut, 0.8 seconds. Call `shine` when it's done. */
export function draw(dim, loc, o = {}) { const { put, out, k } = set(dim, loc, o); put("draw", out(0.015), { size: 0.5 * k, life: 0.8 }); }
export function shine(dim, loc, o = {}) { const { put, out, k } = set(dim, loc, o); put("halo", out(0.01), { size: 0.5 * k, life: 1.1, alpha: 0.7 }); put("sign", out(0.015), { size: 0.5 * k, life: 1.1 }); }
/** 3. A machine wakes: the ring, then small signs. */
export function wake(dim, loc, o = {}) { const { put, out, k } = set(dim, loc, o); put("wake", out(0.06), { size: 0.95 * k, life: 0.55 }); put("halo", out(0.01), { size: 0.5 * k, life: 0.9 }); put("drift", at(out(0.1), UP, 0.45 * k), { count: 5, size: 0.28 * k, life: 1.5, speed: 0.62, radius: 0.75 * k, sign: 0, mix: 8 }); }
/** 4. It runs: one small sign. Call it every 5 seconds, not all the time. */
export function run(dim, loc, o = {}) { if (!room(dim, loc)) return; const { put, out, k } = set(dim, loc, o); put("drift", at(out(0.1), UP, 0.4 * k), { size: 0.28 * k, life: 1.9, speed: 0.42, radius: 0.4 * k }); }
/** 5. Running low. Call it every 2 seconds. */
export function low(dim, loc, o = {}) { if (!room(dim, loc)) return; const { put, out, k } = set(dim, loc, o); put("sign", out(0.015), { size: 0.5 * k, life: 1, flicker: 1 }); put("sparks", at(out(0.05), UP, -0.12 * k), { count: 2, size: 0.15, speed: 0.5, life: 0.65, radius: 0.2 * k, gravity: -5 }); }
/** 6. It goes out. */
export function goOut(dim, loc, o = {}) { const { put, out, k } = set(dim, loc, o); put("crumble", out(0.015), { size: 0.5 * k, life: 0.7 }); put("dust", out(0.05), { count: 14, size: 0.1, speed: 0.45, life: 1.3, radius: 0.2 * k, gravity: -3.5 }); }
/** 7. It breaks. */
export function shatter(dim, loc, o = {}) { const { put, out, k, body } = set(dim, loc, o); put("wake", out(0.06), { size: 0.7 * k, life: 0.3 }); put("shards", out(0.08), { count: 10, size: 0.13, speed: 2.8, life: 1.1, radius: 0.18 * k, gravity: -9 }); put("strokes", out(0.1), { count: 6, size: 0.16, speed: 2.4, life: 0.9, radius: 0.2 * k, gravity: -6 }); put("chips", out(0.05), { count: 5, size: 0.08, speed: 2, life: 1, radius: 0.2 * k, gravity: -9 }, body); }

// ---- where the power comes from
const way = (a, b) => { const d = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z }; return { d, far: Math.hypot(d.x, d.y, d.z) || 1 }; };
/** 8. Splinters fly from a crystal into the rune for `seconds`. */
export function feed(dim, from, to, o = {}) { const { d } = way(from, to), s = o.seconds ?? 2; set(dim, from, o).put("stream", from, { count: 7 * s, time: s, size: 0.17, life: 1.15, dx: d.x, dy: d.y, dz: d.z }); }
/** 9. A steady thread for `seconds`. One particle per 1.5 blocks. */
export function thread(dim, from, to, o = {}) { if (!room(dim, from)) return; const { put } = set(dim, from, o), { d, far } = way(from, to), n = Math.ceil(far / 1.5); for (let i = 0; i < n; i++) put("thread", at(from, d, (i + 0.5) / n), { size: 0.11, len: far / n / 2, life: o.seconds ?? 2, dx: d.x / far, dy: d.y / far, dz: d.z / far }); }
/** 10. It fills up from the air for `seconds`. loc: where the motes go. */
export function fill(dim, loc, o = {}) { const s = o.seconds ?? 2; set(dim, loc, o).put("gather", loc, { count: 10 * s, time: s, size: 0.14, radius: o.radius ?? 1.15 }); }
/** 11. Full. */
export function full(dim, loc, o = {}) { const { put, k } = set(dim, loc, { ...o, face: UP }); put("full", loc, { size: 0.72 * k, life: 0.6 }); put("sparks", loc, { count: 6, size: 0.13, speed: 2.2, life: 0.45, radius: 0.05 }); }

// ---- the eight work runes
/** 12. Lift: on the ground under what floats. Call it every 10 ticks while it goes up or down, not while it hangs still; `mark` true once every 60 ticks for the plate on the ground. */
export function lift(dim, ground, o = {}) { if (!room(dim, ground)) return; const { put, k, body } = set(dim, ground, o), on = (h) => at(ground, UP, h); if (o.mark) put("lift_mark", on(0.03), { size: 1.35 * k, life: 3 }); put("lift_stones", on(0.05), { count: 2, size: 0.14, life: 1.7, speed: 0.6, radius: 1.05 * k }, body); put("lift_bars", on(0.12), { count: 2, size: 0.17, life: 0.8, speed: 0.75, radius: 0.85 * k }); }
/** 13. Push: behind a machine, `dir` = the way it goes (length 1). Call it every 4 ticks while it moves. */
export function push(dim, back, dir, o = {}) { if (!room(dim, back)) return; const { put, k } = set(dim, back, o), d = { dx: dir.x, dy: dir.y, dz: dir.z }; put("push_mark", back, { size: 0.55 * k, life: 0.75, ...d }); put("push_streak", at(back, dir, -0.1), { count: 2, size: 0.12 * k, len: 0.4 * k, life: 0.5, radius: 0.3 * k, ...d }); }
/** 14. Turn: round a wheel. face = the wheel's axle. */
export function turn(dim, loc, o = {}) { if (!room(dim, loc)) return; const { put, k } = set(dim, loc, o); put("turn", loc, { size: 0.84 * k, life: o.seconds ?? 3, speed: o.speed ?? 1 }); }
/** 15. Heat: over a forge or stove. Call it every 4 ticks while something cooks; `glow` true once every 60 ticks. */
export function heat(dim, loc, o = {}) { if (!room(dim, loc)) return; const { put, k } = set(dim, loc, { ...o, color: o.color ?? "heat" }); put("embers", loc, { count: 2, size: 0.17, life: 1.1, speed: 0.95, radius: 0.36 * k }); if (o.glow) put("glow", at(loc, UP, 0.06), { size: 0.75 * k, life: 3 }); }
/** 16. Light: when the lamp goes on: the glow, 3 seconds. `specks` true: one speck, every few seconds. */
export function lamp(dim, loc, o = {}) { if (!room(dim, loc)) return; const { put, k } = set(dim, loc, { ...o, color: o.color ?? "lamp" }); if (o.specks) put("embers", at(loc, UP, -0.34), { size: 0.13, life: 2.2, speed: 0.22, radius: 0.6 * k }); else put("glow", loc, { size: 1.05 * k, life: 3, alpha: 0.8 }); }
/** 17. Hold: corners snap shut. loc: the middle of the target, size 1 for a mob two blocks high. */
export function hold(dim, loc, o = {}) { const { put, k } = set(dim, loc, o); put("hold", loc, { size: 1.15 * k, life: 1.1 }); }
/** 18. Call: waves to both sides. */
export function call(dim, loc, o = {}) { const { put, k } = set(dim, loc, o); put("call", loc, { size: 1.3 * k, life: 1.1 }); }
/** 19. Guard: a plate where it was hit. face = where the hit came from. */
export function guard(dim, loc, o = {}) { const { put, out, k } = set(dim, loc, o); put("guard", out(0.02), { size: 0.95 * k, life: 0.95 }); put("sparks", out(0.05), { count: 6, size: 0.14, speed: 2.6, life: 0.35, radius: 0.05 }); }
/** 20. A rune gone wrong. Call it every 20 ticks. */
export function wrong(dim, loc, o = {}) { if (!room(dim, loc)) return; const { put, out, k } = set(dim, loc, { ...o, color: o.color ?? "wrong" }); put("glitch", out(0.015), { size: 0.5 * k, life: 1.05 }); put("sparks", out(0.05), { count: 3, size: 0.14, speed: 2.4, life: 0.4, radius: 0.15 * k, gravity: -4 }); put("strokes", out(0.05), { size: 0.14, speed: 1.5, life: 0.8, radius: 0.1, gravity: -6 }); }
