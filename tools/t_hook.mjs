// 0.69.0 checks: the Vine Hook. First the sums of engine/rope.js by themselves, then the real trinket in a small world with Minecraft's own
// gravity, air drag, walls and pushes that arrive a tick late. Run: sh run_node.sh t_hook.mjs
import { ItemStack, system, world } from "@minecraft/server";
import { addPlayer, newWorld, run } from "./runesim.mjs";
await import("./s/main.js");
const R = await import("./s/engine/rope.js"), { TRINKETS } = await import("./s/engine/relics.js"), CH = await import("./s/engine/charges.js"), { st, forget } = await import("./s/engine/state.js"), { itemLore } = await import("./s/engine/lore.js");
const { step, len, sub, slide, G } = R, HOOK = "mcrpg:vine_hook";
let fails = 0; const ok = (c, m) => { console.log(c ? "ok  " : "FAIL", m); if (!c) fails++; };
const unit = (x, y, z) => { const n = Math.hypot(x, y, z); return { x: x / n, y: y / n, z: z / n }; }, UP = { x: 0, y: 1, z: 0 }, rad = Math.PI / 180;
// ---- the sums
const hang = (deg, L = 12) => ({ p: { x: 0, y: 20 - L * Math.cos(deg * rad), z: -L * Math.sin(deg * rad) }, v: { x: 0, y: 0, z: 0 }, a: { x: 0, y: 20, z: 0 }, rope: L, want: L, least: 2, most: 24 }), along = (s) => ({ x: 0, y: 0, z: Math.sign(s.v.z) || 1 });
{ let s = hang(50), low = 0, was = 0; const tops = []; for (let k = 0; k < 400; k++) { const y = s.p.y; s = step(s, UP); low = Math.max(low, len(s.v)); if (was > 0 && s.p.y <= y) tops.push(y); was = s.p.y - y; }
  const h = 12 - 12 * Math.cos(50 * rad), want = Math.sqrt(2 * G * h); ok(Math.abs(low - want) / want < 0.05, `fastest at the bottom like a pendulum (${(low * 20).toFixed(1)} and ${(want * 20).toFixed(1)} blocks a second)`); ok(tops.at(-1) > 8 + h * 0.85 && Math.max(...tops) < 8 + h * 1.1, "it keeps its height"); }
{ let s = hang(35), a = 0, b = 0; for (let k = 0; k < 300; k++) { s = step(s, along(s)); if (k < 80) a = Math.max(a, len(s.v)); else b = Math.max(b, len(s.v)); } ok(b > a && b <= R.TOP + 1e-9, `looking along gains speed, up to the top (${(a * 20).toFixed(0)}, ${(b * 20).toFixed(0)})`); }
{ let s = hang(50); for (let k = 0; k < 18; k++) s = step(s, { x: 0, y: 0, z: 1 }); for (let k = 0; k < 14; k++) s = step(s, unit(1, 0, 1)); const to = Math.atan2(s.v.x, s.v.z) / rad; ok(to > 25 && to < 70, `looking to the side curves the swing (${to.toFixed(0)} degrees)`); }
{ let s = hang(0); for (let k = 0; k < 20; k++) s = step(s, UP, 1); ok(s.rope < 8.5 && Math.abs(s.p.y - 12) < 0.6, `climbing: 4 blocks up in a second (${(s.p.y - 8).toFixed(1)})`); for (let k = 0; k < 200; k++) s = step(s, UP, 1); ok(s.rope === 2 && s.p.y < 18.1, "never into the block"); for (let k = 0; k < 40; k++) s = step(s, UP, -1); ok(s.p.y < 11 && s.p.y > 9, `and down again (${s.p.y.toFixed(1)})`); for (let k = 0; k < 300; k++) s = step(s, UP, -1); ok(s.rope <= 24.001, "never longer than the hook reaches"); }
{ const wall = (at, dir, far) => (at.z + dir.z * far > 3 ? "North" : undefined); let s = hang(50), most = 0; for (let k = 0; k < 200; k++) { s = slide(s.p, step(s, { x: 0, y: 0, z: 1 }), wall); most = Math.max(most, s.p.z); } ok(most <= 3.01 && s.p.y < 10, `a wall in the way stops the swing (${most.toFixed(2)} of 3)`); }

// ---- the trinket. solid(x, y, z): the world
let w, p, v, late, hurt, solid, LAG = 0;   // LAG: ticks more before a push arrives
const F = Math.floor, isIn = (l) => solid(F(l.x), F(l.y), F(l.z));
function scene(world_, at = { x: 0.5, y: 64, z: 0.5 }) {
  solid = (x, y, z) => y < 64 || !!world_(x, y, z); w = newWorld({ wall: 1e9 }); forget("me"); p = addPlayer("me"); p.dp["mcrpg:started"] = true; Object.assign(p, { location: { ...at }, isInWater: false, isJumping: false }); v = { x: 0, y: 0, z: 0 }; late = []; hurt = 0; w.ropes = 0;
  const m = w.dim.spawnParticle; w.dim.spawnParticle = (id, ...a) => { if (/mcrpg:chain/.test(id)) w.ropes++; return m.call(w.dim, id, ...a); };
  w.dim.getBlock = (l) => { const s = isIn(l); return { typeId: s ? "minecraft:stone" : "minecraft:air", isAir: !s, isSolid: s, isLiquid: false, location: l }; };
  w.dim.getBlockFromRay = (from, dir, { maxDistance }) => { let last = { x: F(from.x), y: F(from.y), z: F(from.z) }; for (let k = 0; k <= maxDistance; k += 0.02) { const q = { x: from.x + dir.x * k, y: from.y + dir.y * k, z: from.z + dir.z * k }, b = { x: F(q.x), y: F(q.y), z: F(q.z) }; if (isIn(q)) { const face = last.y > b.y ? "Up" : last.y < b.y ? "Down" : last.x > b.x ? "East" : last.x < b.x ? "West" : last.z > b.z ? "South" : "North"; return { block: { typeId: "minecraft:stone", location: b }, face, faceLocation: sub(q, b) }; } last = b; } return undefined; };
  p.move = 0; p.inputInfo = { lastInputModeUsed: "Gamepad", getMovementVector: () => ({ x: 0, y: p.move }), getButtonState: () => (p.jump ? "Pressed" : "Released") };
  p.applyKnockback = (h, up) => late.push([system.currentTick, true, { x: h.x, y: up, z: h.z }]); p.applyImpulse = (i) => late.push([system.currentTick, false, i]); p.removeEffect = (n) => { delete p.fx[n]; };
  p.inv[0] = new ItemStack(HOOK); p.selectedSlotIndex = 0;
}
/** Minecraft moves the player: pushes a tick late, collision for a body 0.6 wide and 1.8 high. */
async function go(n = 1, each) {
  for (let i = 0; i < n; i++) {
    await run(1); for (const m of late.filter((x) => x[0] < system.currentTick - LAG)) { late.splice(late.indexOf(m), 1); v = m[1] ? { ...m[2] } : { x: v.x + m[2].x, y: v.y + m[2].y, z: v.z + m[2].z }; }
    if (p.move && !p.isOnGround) { const l = p.look, f = Math.hypot(l.x, l.z) || 1; v.x += l.x / f * 0.02 * p.move; v.z += l.z / f * 0.02 * p.move; }
    const hit = (l) => { for (const x of [-0.3, 0.3]) for (const z of [-0.3, 0.3]) for (const y of [0, 0.9, 1.79]) if (isIn({ x: l.x + x, y: l.y + y, z: l.z + z })) return true; return false; };
    let l = p.location; for (const a of ["y", "x", "z"]) { const parts = Math.ceil(Math.abs(v[a]) / 0.2) || 1; for (let k = 0; k < parts; k++) { const to = { ...l, [a]: l[a] + v[a] / parts }; if (hit(to)) { if (a === "y" && v.y < -1.1 && !(p.fx.slow_falling?.until > system.currentTick)) hurt++; if (a === "y" && v.y < 0) l = { ...l, y: F(l.y + 0.001) }; v[a] = 0; break; } l = to; } }
    p.location = l; p.isOnGround = hit({ ...l, y: l.y - 0.01 }); const slow = p.fx.slow_falling?.until > system.currentTick, drag = p.isOnGround ? 0.546 : 0.91; v = { x: v.x * drag, y: slow ? Math.max(v.y - 0.01, -0.12) : (v.y - 0.08) * 0.98, z: v.z * drag }; each?.();
  }
}
const look = (x, y, z) => { p.look = unit(x - p.location.x, y - p.location.y - 1.6, z - p.location.z); }, use = async () => { world.__emit("itemUse", { source: p, itemStack: p.inv[0].clone() }); await go(1); }, left = () => Math.floor(CH.chargesOf(p, TRINKETS, HOOK) + 1e-6), h = () => st(p).hook;
const claws = () => w.entities.filter((e) => e.isValid && e.typeId === "mcrpg:fx_model"), slab = (x, y, z) => y === 79 && Math.abs(x) <= 1 && Math.abs(z - 11) <= 1;

ok(TRINKETS[HOOK].name === "Grapple" && !/vine|thorn|rope/i.test(itemLore(HOOK).join(" ")), "it is called Grapple, and its text says chain");
ok(TRINKETS[HOOK].charges === 6 && /Charges: 6/.test(itemLore(HOOK).join(" ").replace(/§./g, "")) && /while you're on the ground/.test(itemLore(HOOK).join(" ").replace(/§./g, "")), "6 hooks, and the lore says they come back on the ground");
{ // under a block: swing, climb, jump off, land
  scene(slab); await go(25); look(0.5, 79, 11.5); await use(); await go(3); ok(h()?.mode === "swing" && left() === 5 && !p.msgs.length, "a block above: you hang on the rope, one hook gone, no text"); p.look = { x: 0, y: 0, z: 1 }; let fast = 0, low = 99, sets = 0, off = 0; await go(70, () => { fast = Math.max(fast, len(v)); low = Math.min(low, p.location.y); off = Math.max(off, h()?.off ?? 9); }); sets = h().sets;
  ok(fast > 0.6 && fast < 1.4 && off < 1.2 && sets < 12, `it swings (top ${(fast * 20).toFixed(0)} blocks a second, off ${off.toFixed(2)}, ${sets} whole pushes)`); ok(w.ropes > 200 && w.ropes < 700, `the rope is drawn (${(w.ropes / 73 * 20).toFixed(0)} particles a second)`);
  ok(claws().length === 1 && len(sub(claws()[0].location, { x: 0.5, y: 79, z: 11.5 })) < 1.5, "the claw sits at the block you hang from");
  const r0 = h().rope; p.move = 1; await go(30); const r1 = h().rope; ok(r1 < r0 - 4, `stick forward climbs (${r0.toFixed(1)} to ${r1.toFixed(1)})`); p.move = 0; await go(5); p.move = -1; await go(25); p.move = 0; ok(h().rope > r1 + 3, `stick back goes down (${h().rope.toFixed(1)})`);
  await go(200); ok(left() === 5, "nothing comes back while you hang"); p.jump = true; await go(2); p.jump = false; ok(h()?.mode !== "swing", "jump lets go"); await go(80); ok(p.isOnGround && !h() && !hurt, "you land, unhurt"); ok(!claws().length, "and the claw is gone"); const T0 = Date.now; const base = T0(); let ticks = system.currentTick; Date.now = () => base + (system.currentTick - ticks) * 50; p.inv[0].dp["mcrpg:charge"] = JSON.stringify({ c: 0, t: 0 }); await go(110); ok(left() === 1, `one hook back after 4 s on the ground (${left()})`); Date.now = T0; }
{ scene(slab); await go(5); p.move = 1; look(0.5, 79, 11.5); await use(); await go(40); const a = h().want; await go(20); ok(h().want === a, "running up with the stick forward isn't climbing"); p.isSneaking = true; await go(3); ok(h().mode === "fall" && p.fx.slow_falling, "crouch lets you down softly"); p.isSneaking = false; p.move = 0; await go(150); ok(!h() && !hurt, "and you land"); }
{ // the side of a tower, 12 high: swing against it, climb, and up onto it
  scene((x, y, z) => z >= 10 && z <= 12 && Math.abs(x) <= 1 && y < 76); await go(5); look(0.5, 75.5, 10); await use(); await go(4); ok(h()?.mode === "swing", "the side of a wall: the rope holds"); p.look = unit(0, 0.3, 1); let bob = 0, y = 0; await go(80); y = p.location.y; await go(40, () => { bob = Math.max(bob, Math.abs(p.location.y - y)); }); ok(p.location.z < 9.71 && bob < 0.6, `you hang still against the wall (moves ${bob.toFixed(2)})`);
  p.move = 1; await go(120); p.move = 0; await go(30); ok(p.location.y === 76 && p.location.z > 9.7 && p.isOnGround && !h(), `stick forward: up the wall and onto it (${p.location.y.toFixed(1)}, ${p.location.z.toFixed(1)})`); }
{ // 0.72.0: jumping off throws you up, and onto the top of the wall you hang on (John, Dec 31: "it was hard to get on top of the tower")
  const tower = (x, y, z) => z >= 10 && z <= 12 && Math.abs(x) <= 1 && y < 76, tap = async () => { p.jump = true; await go(2); p.jump = false; };
  for (const [y, name] of [[75.5, "the top block"], [73.5, "2 blocks lower"], [72.5, "3 lower"]]) for (const up of y > 75 ? [71.2, 72.5] : [71.2]) for (const [push, lag] of [[0, 0], [1, 0], [0, 3], [1, 3]]) {
    scene(tower); LAG = lag; await go(5); look(0.5, y, 10); await use(); await go(4); p.look = unit(0, 0.3, 1); await go(70); p.move = 1; for (let i = 0; i < 90 && p.location.y < up; i++) await go(1); if (!push) { p.move = 0; await go(12); } if (h()?.mode !== "swing") continue;   // hooked at the top, the stick alone gets you over
    const from = p.location.y; await tap(); await go(60); p.move = 0; await go(20);
    ok(p.location.y === 76 && p.isOnGround && !h() && !hurt, `hooked ${name}${push ? ", stick forward" : ""}${lag ? ", 3 ticks late" : ""}: a jump from ${from.toFixed(1)} puts you on top (${p.location.y.toFixed(1)})`); LAG = 0; }
  scene(tower); LAG = 3; await go(5); look(0.5, 75.5, 10); await use(); await go(4); p.look = unit(0, 0.3, 1); await go(80); p.move = 1; await go(120); p.move = 0; await go(30); ok(p.location.y === 76 && p.isOnGround, `the stick alone, 3 ticks late: onto it, and you stay there (${p.location.y.toFixed(1)})`); LAG = 0;
  scene(tower); await go(5); look(0.5, 73.5, 10); await use(); await go(4); p.look = unit(0, 0.3, 1); await go(70); p.look = unit(0, 0.2, -1); const y0 = p.location.y; let top = 0; await tap(); await go(80, () => { top = Math.max(top, p.location.y); }); ok(top > y0 + 3 && p.location.y === 64 && !hurt, `looking away from it: up ${(top - y0).toFixed(1)} blocks, not onto it, and down unhurt`);
  scene(slab); await go(5); look(0.5, 79, 11.5); await use(); p.look = { x: 0, y: 0.1, z: 1 }; for (let i = 0; i < 200 && !(v.z > 0.6 && Math.abs(v.y) < 0.15); i++) await go(1); const z = v.z, b = p.location.y; top = 0; await tap(); await go(2); ok(v.z > z * 0.85, `the speed sideways stays (${(z * 20).toFixed(0)}, ${(v.z * 20).toFixed(0)})`); await go(90, () => { top = Math.max(top, p.location.y); }); ok(top > b + 3 && top < b + 9 && p.location.y === 64 && !hurt && !h(), `off a swing: ${(top - b).toFixed(1)} blocks up, then down unhurt`);
  // from as high as it gets, hook after hook: every launch costs a hook, and the landing stays soft
  scene((x, y, z) => z >= 10 && z <= 12 && Math.abs(x) <= 1 && y < 200); await go(5); let n = 0; for (; n < 9 && left() > 0; n++) { look(0.5, p.location.y + 14, 10); await use(); await go(14); await tap(); await go(12); } const high = p.location.y; ok(n === 6, `six throws, then none (${n})`); p.look = unit(0, 0.2, -1); await go(400); ok(p.location.y === 64 && !hurt && !h(), `down from ${(high - 64).toFixed(0)} blocks unhurt`);
  // his place jumps in one tick (a slow world): that's no speed to push him with (test pack 1.1.6: "top 70")
  scene(slab); await go(5); look(0.5, 79, 11.5); await use(); await go(20); let most = 0; const k0 = p.applyKnockback; p.applyKnockback = (a, up) => { most = Math.max(most, Math.hypot(a.x, up, a.z)); k0(a, up); }; p.location = { ...p.location, z: p.location.z - 3.5 }; await go(20); ok(most > 0 && most <= R.TOP + 0.3, `a jump of his place is no push (${(most * 20).toFixed(0)} blocks a second at most)`);
}
{ // level, and below
  scene((x, y, z) => z === 16 && y < 70); await go(5); look(0.5, 65.6, 16); await use(); let fast = 0; await go(60, () => { fast = Math.max(fast, len(v)); }); ok(p.location.z > 14.5 && !h() && fast < 1.1, `a wall in front: it pulls you there (${p.location.z.toFixed(1)}, top ${(fast * 20).toFixed(0)})`);
  scene((x, y, z) => z >= 9 && y < 67); await go(5); look(0.5, 66.6, 9); await use(); await go(70); ok(p.location.y === 67 && p.location.z > 8.7 && !h(), `a ledge 3 high: onto it (${p.location.y}, ${p.location.z.toFixed(1)})`);
  scene((x, y, z) => z < 2 && y < 80, { x: 0.5, y: 80, z: 0.5 }); await go(5); p.location.z = 1.5; look(0.5, 64, 12); await use(); await go(90); ok(p.location.y === 64 && Math.abs(p.location.z - 12) < 1.5 && !h() && !hurt, `the ground below: down there, unhurt (${p.location.y}, ${p.location.z.toFixed(1)})`); }
{ // chain, a block that breaks, nothing there, empty, death
  let gone = false; scene((x, y, z) => (slab(x, y, z) || slab(x, y, z - 12)) && !gone); await go(5); look(0.5, 79, 11.5); await use(); p.look = { x: 0, y: 0.1, z: 1 }; await go(30); const a = h(), sp = len(a.v); look(0.5, 79, 23.5); await use(); await go(2); ok(h() !== a && h().mode === "swing" && left() === 4 && len(h().v) > sp * 0.5, `from one rope to the next, with your speed (${(sp * 20).toFixed(0)}, ${(len(h().v) * 20).toFixed(0)})`); await go(9); ok(claws().length === 1, `one claw, not two (${claws().length})`); await go(20); gone = true; await go(12); ok(h()?.mode !== "swing", "the block breaks: the rope is gone"); await go(120); ok(!h() && !hurt, "and you land unhurt");
  scene(() => false); await go(5); p.look = UP; await use(); await go(5); ok(!h() && left() === 6 && !p.msgs.length && st(p).refused?.far > 0, "nothing there: a wingbeat and a puff, no text, no hook gone");
  p.inv[0].dp["mcrpg:charge"] = JSON.stringify({ c: 0, t: 0 }); p.isOnGround = false; solid = (x, y, z) => slab(x, y, z); look(0.5, 79, 11.5); await use(); await go(1); ok(!h() && !p.msgs.length, "no hooks left: it fizzes, no text");
  scene(slab); await go(5); look(0.5, 79, 11.5); await use(); await go(20); p.hp = 0; await go(2); ok(!h(), "you die: it stops"); await go(9); ok(!claws().length, "and no claw is left"); }
ok(!w.errors, "no errors in the event handlers");
{ // the Rune Sling: it waits, turns to where you look, throws you there, and is ready again
  const { aimOf } = await import("./s/engine/sling.js");
  const throwOf = async (deg, world_ = () => false, each) => { scene(world_); await go(5); hurl(p, deg); let top = 0, n = 0; while (n++ < 400 && (h() || n < 5)) { each?.(n); await go(1); top = Math.max(top, p.location.y - 64); } return { far: p.location.z, top, n }; };
  const hurl = (q, deg) => { q.look = unit(0, Math.sin(deg * rad), Math.cos(deg * rad)); H.hurl(makeCtx(q, "other", {}).sure(), q, aimOf({ x: -deg, y: 0 })); }, H = await import("./s/engine/vine_hook.js"), { makeCtx } = await import("./s/engine/api.js");
  const mid = await throwOf(45), flat = await throwOf(0), up = await throwOf(90);
  ok(mid.far > 75 && mid.far < 115 && mid.top > 10 && p.isOnGround && !hurt, `45 degrees up: ${mid.far.toFixed(0)} blocks far, ${mid.top.toFixed(0)} high, ${(mid.n / 20).toFixed(1)} seconds, unhurt`);
  ok(flat.far > 70 && up.far > 30 && up.top < 50, `looking level or straight up still throws you forward (${flat.far.toFixed(0)} and ${up.far.toFixed(0)} blocks)`);
  // 0.72.3, John: "it barely launches the player 20 blocks". The seat puts you down a little beside where you sat, a push gets lost, the connection is slow: the throw goes on
  for (const [what, each, lag] of [["put down 2 blocks aside", (n) => { if (n === 3) p.location = { ...p.location, x: p.location.x + 2 }; }, 0], ["the first push is lost", (n) => { if (n < 4) late.length = 0; }, 0], ["pushes 6 ticks late", undefined, 6], ["6 ticks late and put aside", (n) => { if (n === 8) p.location = { ...p.location, x: p.location.x - 2.5 }; }, 6]]) {
    LAG = lag; const t = await throwOf(45, undefined, each); LAG = 0; ok(t.far > 75 && t.far < 130 && !hurt, `${what}: still ${t.far.toFixed(0)} blocks, unhurt`); }
  const wall = await throwOf(45, (x, y, z) => z >= 20 && z < 22 && y < 90); ok(wall.far < 20 && p.isOnGround && !hurt, "a wall in the way: you come down in front of it, unhurt");
  scene(() => false); await go(5); let riders = [], out = 0; const props = { "mcrpg:throw": 0 }, sling = { id: "sl", location: { ...p.location }, dimension: w.dim, yaw: 170, getComponent: () => ({ getRiders: () => riders, ejectRider() { out++; riders = []; } }), getProperty: (k) => props[k], setProperty: (k, x) => { props[k] = x; }, getRotation() { return { x: 0, y: this.yaw }; }, setRotation(r) { this.yaw = r.y; } };
  const get = world.getDimension; world.getDimension = (d) => ({ getEntities: (o) => (o?.families?.[0] === "rune_sling" ? (d === "overworld" ? [sling] : []) : get.call(world, d).getEntities(o)) }); await go(25);   // the game loop has to find it and run it by itself: 0.71.6 and 0.72.1 never looked, and nothing happened when John sat down
  p.getRotation = () => ({ x: -45, y: -170 }); const tick = async (n) => { await go(n); }, state = () => props["mcrpg:throw"];
  await tick(10); ok(state() === 0, "empty, it does nothing"); riders = [p]; await tick(30); ok(state() === 1 && !out, "somebody gets on: it wakes, and waits"); riders = []; await tick(4); ok(state() === 0, "you get off in time: nothing happens");
  riders = [p]; await tick(40); ok(Math.abs(((sling.yaw + 170 + 540) % 360) - 180) < 2 && !out, `it turned the short way to where you look (${sling.yaw})`); await tick(24); ok(out === 1 && state() === 2 && h()?.mode === "glide", "after three seconds it throws you");
  await tick(60); ok(state() === 2, "the arm goes back"); await tick(30); ok(state() === 0, "ready again"); world.getDimension = get;
}
console.log(fails ? `${fails} FAILED` : "all good"); process.exit(fails ? 1 : 0);
