// 0.73.0 checks: the rune ships burn Refined Amethyst, a dry one floats down with everybody in it, and the airship's chest. All of it through the game loop, as in the game.
// The screen itself is Minecraft's (container_type horse) and can only be tried there. Run: sh run_node.sh t_ship_fuel.mjs
import { ItemStack, addPlayer, newWorld, problems, run, system, world } from "./strict.mjs";
await import("./s/main.js");
const { FULL, USED, EMPTY, fuelIn, fuelOf } = await import("./s/engine/fuel.js"), { atSlot } = await import("./s/engine/ships.js"), { forget } = await import("./s/engine/state.js");
let fails = 0; const ok = (c, m) => { console.log(c ? "ok  " : "FAIL", m); if (!c) fails++; };
globalThis.__durable = { [USED]: 1000, [EMPTY]: 1000 };
const T0 = 1.8e12; Date.now = () => T0 + system.currentTick * 50;
const PLANE = "mcrpg:rune_plane", AIRSHIP = "mcrpg:rune_airship", RAFT = "mcrpg:rune_raft", LIFT = "mcrpg:rune_lift", CAR = "mcrpg:rune_roadster", DRILL = "mcrpg:rune_drill", FLOOR = 64;
let w, ship, crew, went;
/** A ship over a floor at y 64, and players aboard. `items`: what each one carries. It flies as its component groups say: at full speed, or with none at all. */
function scene(type, y, ...items) {
  w = newWorld({ wall: 1e6 }); w.dim.heightRange = { min: -64, max: 320 }; went = 0;
  crew = items.map((bag, i) => { forget(`p${i}`); const p = addPlayer(`p${i}`); p.dp["mcrpg:started"] = true; bag.forEach((it, k) => { p.inv[k] = it && new ItemStack(...it); }); return p; });
  w.players = [...crew]; const mob = w.dim.spawnEntity(type, { x: 0, y, z: 0 }); ship = mob; mob.families = ["rune_ship"];
  const slots = Array(type === AIRSHIP ? 16 : 5).fill(undefined);
  Object.assign(mob, { props: { "mcrpg:height": 0, "mcrpg:fuel": 2, "mcrpg:chest": 0 }, events: [], v: 0, aboard: [...crew], isOnGround: false, box: slots,
    getComponent: (n) => (n === "minecraft:rideable" ? { getRiders: () => mob.aboard } : n === "minecraft:inventory" ? { container: { size: slots.length, getItem: (i) => slots[i]?.clone(), setItem: (i, x) => { slots[i] = x?.clone(); } } } : undefined),
    triggerEvent: (id) => mob.events.push(id), applyImpulse: (v) => { mob.v += v.y; } });
  for (const p of crew) { const get = p.getComponent.bind(p); p.getComponent = (n) => (n === "minecraft:riding" ? (mob.aboard.includes(p) ? { entityRidingOn: mob } : undefined) : get(n)); }
  world.getDimension = (d) => { if (d !== "overworld") throw new Error("unloaded"); return w.dim; };
}
const dry = () => ship.events.at(-1) === "mcrpg:dry";
/** `go`: blocks a tick the pilot wants to go, up and ahead. */
const fly = (ticks, go = { x: 0, y: 0 }) => run(ticks, () => {
  const can = ship.aboard.length && !dry(), l = ship.location, floor = w.floor ?? FLOOR; ship.v *= 0.91;
  const y = Math.max(floor, l.y + ship.v + (can ? go.y : 0)); if (y === floor) ship.v = 0; went += can ? go.x : 0;
  ship.location = { x: l.x + (can ? go.x : 0), y, z: l.z }; ship.isOnGround = y === floor && floor === FLOOR;
  for (const p of ship.aboard) { p.location = { ...ship.location }; p.isOnGround = false; }
});
const fuel = () => ship.props["mcrpg:fuel"], bag = (p) => Math.round(fuelOf(p, 0)), slot = () => Math.round(fuelIn(ship.box[0]));
const crystals = () => [ship.box[0], ...crew.flatMap((p) => p.inv)].reduce((n, x) => n + (/refined_amethyst/.test(x?.typeId) ? x.amount : 0), 0);

// ---- how far a crystal goes
for (const [type, speed, minutes, blocks] of [[PLANE, 15 / 20, 5, 4500], [AIRSHIP, 5.8 / 20, 10, 3480], [RAFT, 5.8 / 20, 10, 3480]]) {
  scene(type, 100, [[FULL, 1]]); let t = 0, flicker = 0;
  while (!dry() && t < 900) { await fly(20, { x: speed, y: 0 }); t++; if (fuel() === 1) flicker++; }
  ok(Math.abs(t - minutes * 60) < 25 && Math.abs(went - blocks) < 300, `${type}: one crystal lasts ${minutes} minutes and about ${blocks} blocks (${t} s, ${Math.round(went)})`);
  ok(flicker > 50 && flicker < 90, `its light flickers for the last minute (${flicker} s)`);
  const top = ship.location.y; let fastest = 0; for (let k = 0; k < 40 && ship.location.y > FLOOR; k++) { const y = ship.location.y; await fly(20, { x: speed, y: 0.4 }); fastest = Math.max(fastest, y - ship.location.y); }
  ok(top > 95 && ship.location.y === FLOOR && fastest < 4, `then it floats down, whatever the pilot presses (at most ${fastest.toFixed(1)} blocks a second)`);
  ok(crew[0].fx.slow_falling?.until > system.currentTick && ship.aboard.length === 1 && !w.log.some((x) => x[1] === "p0" && x[2] === "dmg"), "with the pilot in it, unhurt, falling slowly should they jump out");
}
// ---- on the ground, and nobody aboard
scene(PLANE, FLOOR, [[FULL, 1]]); await fly(1200); ok(bag(crew[0]) === 100 && fuel() === 2, "sitting in it on the ground costs nothing");
await fly(200, { x: 0.3, y: 0 }); ok(slot() > 0 && slot() < 100 && bag(crew[0]) === 0, "running along the ground does: the crystal went from the bag into the slot");
scene(PLANE, 90, [[FULL, 1]]); ship.aboard = []; await fly(300); ok(bag(crew[0]) === 100 && ship.location.y < 90, "an empty one comes down and burns nothing");
scene(PLANE, FLOOR, []); await fly(45, { x: 0, y: 0.4 }); ok(dry() && fuel() === 0 && ship.location.y < FLOOR + 14, "without a crystal it doesn't get off the ground, or only just");
// ---- waking up again
crew[0].inv[3] = new ItemStack(FULL, 1); await fly(45); ok(!dry() && fuel() === 2, "a crystal in the bag wakes it");
scene(AIRSHIP, 80, [[FULL, 1]]); await fly(20 * 640); const n = ship.events.length; await fly(20 * 120); ok(dry() && ship.events.length === n, `a drop that came back by itself doesn't make it hop (${ship.events.join(", ")})`);
await fly(20 * 240); ok(!dry(), "with a tenth of a crystal it flies again");
// ---- who pays
scene(AIRSHIP, 100, [[FULL, 1]], [[FULL, 2]]); await fly(20 * 60, { x: 0.29, y: 0 }); ok(slot() < 95 && bag(crew[0]) === 0 && bag(crew[1]) === 200, "the pilot's crystals go first");
scene(AIRSHIP, 100, [], [[FULL, 2]]); await fly(20 * 60, { x: 0.29, y: 0 }); ok(!dry() && bag(crew[1]) === 100 && slot() < 95, "then a friend's, before everybody has to come down");
scene(AIRSHIP, 100, []); crew[0].getGameMode = () => "Creative"; await fly(20 * 60, { x: 0.29, y: 0 }); ok(!dry() && fuel() === 2, "in creative it needs none");
// ---- the slot
scene(PLANE, 100, [[FULL, 1]]); ship.box[0] = new ItemStack(FULL, 1); await fly(20 * 200, { x: 0.6, y: 0 }); ok(slot() < 50 && bag(crew[0]) === 100, `what's in the slot goes first (${slot()}%, the one in the bag is whole)`);
await fly(20 * 150, { x: 0.6, y: 0 }); ok(!dry() && slot() > 60 && crystals() === 2 && bag(crew[0]) < 10, `then the next one goes in by itself, and the empty one is in the bag (slot ${slot()}%)`);
await fly(20 * 400, { x: 0.6, y: 0 }); ok(ship.events.includes("mcrpg:dry") && crystals() === 2, "until both are empty, and none is gone");
scene(PLANE, FLOOR, [[FULL, 2]]); ship.box[0] = undefined; await fly(400); ok(!ship.box[0] && bag(crew[0]) === 200 && !dry(), "sitting on the ground you can take it out, and it stays out");
scene(AIRSHIP, FLOOR, []); ship.box[0] = new ItemStack(FULL, 5); await fly(45); ok(ship.box[0].amount === 1 && bag(crew[0]) === 400, "a whole stack in the slot: one stays, the rest is in the pilot's bag");
scene(PLANE, FLOOR, []); ship.box[0] = new ItemStack(EMPTY, 1); { const { write } = await import("./s/engine/charges.js"), { FUEL } = await import("./s/engine/fuel.js"); write(ship.box[0], FUEL, 0); } ship.aboard = []; await run(20 * 60 * 20); const half = slot(); await run(20 * 60 * 21); ok(Math.abs(half - 50) < 3 && ship.box[0].typeId === FULL, `an empty one fills in the slot too, 40 minutes with nobody near (${half}% after 20)`);
// ---- over the void
scene(AIRSHIP, 20, []); w.floor = -999; w.dim.heightRange = { min: 0, max: 256 }; w.dim.getBlockFromRay = () => undefined; await fly(1200); ok(ship.location.y > 0 && ship.location.y < 5, `over the void it stops above the bottom, and nobody and no chest is lost (y ${ship.location.y.toFixed(1)})`);

// ---- the chest
const press = async (p, item) => { const ev = { player: p, target: ship, itemStack: item, cancel: false }; world.__emit("before_playerInteractWithEntity", ev); await run(2); await run(2); return ev.cancel; };
/** Somebody beside the ship who looks at a place on it: blocks to the left, up and forward from its middle. */
function beside(yaw, from, [l, u, f], type = AIRSHIP) {
  scene(type, FLOOR, []); ship.aboard = []; ship.isOnGround = true; ship.rot = { x: 0, y: yaw }; const r = yaw * Math.PI / 180, put = (a, b, c) => ({ x: a * Math.cos(r) - c * Math.sin(r), y: FLOOR + b, z: a * Math.sin(r) + c * Math.cos(r) });
  const p = crew[0], at = put(l, u, f); p.isSneaking = true; p.location = put(...from); const h = p.getHeadLocation(), d = { x: at.x - h.x, y: at.y - h.y, z: at.z - h.z }, len = Math.hypot(d.x, d.y, d.z); p.look = { x: d.x / len, y: d.y / len, z: d.z / len }; return p;
}
const CHEST = [0.44, 1.4, 1.6], STERN = [0, 1, -2.6], packed = (p) => p.inv.some((x) => x?.typeId === AIRSHIP);
ok([0, 90, 200, -45].every((yaw) => [[3, 0, 1.6], [-3, 0, 1.6], [3, 0, 0], [0.4, 0, 5]].every((from) => atSlot(beside(yaw, from, CHEST), ship))), "looking at the chest counts from every side, whichever way the ship stands");
ok([0, 90, 200, -45].every((yaw) => !atSlot(beside(yaw, [3, 0, -2.6], STERN), ship) && !atSlot(beside(yaw, [-3, 0, 0], [-1.5, 0.5, 0.2]), ship) && !atSlot(beside(yaw, [3, 0, 1.6], [6, 1, 1.6]), ship)), "the stern, the other side's hull and looking away don't");
{ const p = beside(90, [3, 0, 1.6], CHEST); ok(!(await press(p)) && ship.isValid && ship.props["mcrpg:chest"] === 1, "crouch and use the chest: the game opens it, the lid goes up"); await run(60); ok(ship.props["mcrpg:chest"] === 1, "it stays up while you stand still");
  p.rot = { x: 3, y: 20 }; await run(3); ok(ship.props["mcrpg:chest"] === 0, "and falls when you turn or walk away"); }
{ const p = beside(0, [3, 0, -2.6], STERN); p.isSneaking = false; ok(!(await press(p)) && ship.isValid && !ship.props["mcrpg:chest"], "without crouching you get on: nothing of ours happens"); }
{ const p = beside(0, [3, 0, -2.6], STERN); ship.box[5] = new ItemStack("minecraft:diamond", 3); ok(!(await press(p)) && ship.isValid && !packed(p) && ship.props["mcrpg:chest"] === 1, "with something in the chest it's never packed up: the chest opens instead"); }
{ const p = beside(0, [3, 0, -2.6], STERN); ok(!(await press(p, new ItemStack("minecraft:stick", 1))) && ship.isValid, "nor with something in your hand"); }
{ const p = beside(0, [3, 0, -2.6], STERN); ship.box[0] = new ItemStack(FULL, 1); await press(p); ok(!ship.isValid && packed(p) && bag(p) === 100, "a crystal in the slot comes back to you with the ship"); }
for (const yaw of [0, 130]) { const p = beside(yaw, [2.5, 0, -1], [0, 1.1, -1.1], PLANE); ok(!(await press(p)) && ship.isValid, "the plane: crouch and use its crystal, and the game opens the slot"); const q = beside(yaw, [1, 0, 4], [0, 0.6, 1.4], PLANE); ok((await press(q)) && !ship.isValid && q.inv.some((x) => x?.typeId === PLANE), "its nose: packed up"); }
{ const p = beside(0, [3, 0, -2.6], STERN); ship.aboard = [addPlayer("bob")]; ok(!(await press(p)) && ship.isValid, "nor under somebody"); }
{ const p = beside(0, [3, 0, -2.6], STERN); const c = await press(p); ok(c && !ship.isValid && packed(p), "empty hand, empty chest, the hull: packed up, and it's in your bag"); }
{ const p = beside(0, [3, 0, -2.6], STERN); const ev = { player: p, target: ship, cancel: false }; world.__emit("before_playerInteractWithEntity", ev); const put = ship.box; const was = ship.getComponent; ship.getComponent = (n) => { if (n === "minecraft:inventory" && ev.cancel) put[3] = new ItemStack("minecraft:diamond", 1); return was(n); }; await run(4); ok(ship.isValid && put[3] && !packed(p), "somebody puts a diamond in at that very moment: it stays"); }
{ scene(AIRSHIP, FLOOR, []); ship.props["mcrpg:chest"] = 1; await run(25); ok(ship.props["mcrpg:chest"] === 0, "a lid left up when the world closed is shut again"); }
// ---- the raft: it stays up under whoever stands on it, and only then (John: "it keeps slowly going up", "when theres no one on it make it fall back down")
{ scene(RAFT, 90, [[FULL, 1]], []); await fly(200); const [p, q] = crew; q.location = { x: 50, y: 64, z: 0 }; ship.clearVelocity = () => { ship.v = 0; };
  const drift = (ticks, step) => run(ticks, () => { const l = ship.location; ship.location = { x: l.x, y: Math.max(FLOOR, l.y + ship.v), z: l.z }; ship.isOnGround = ship.location.y === FLOOR; if (ship.isOnGround) ship.v = 0; else ship.v = Math.max(-0.2, ship.v); step?.(); });   // no air drag: a climb goes on for ever
  ship.aboard = []; ship.v = 0.05; const y0 = ship.location.y, on = (dx = 0) => { p.location = { x: dx, y: ship.location.y + 0.69, z: 1.2 }; }; on(); const before = bag(p) + Math.max(0, slot());
  await drift(600, on); const y1 = ship.location.y; ok(Math.abs(y1 - y0) < 0.3 && bag(p) + Math.max(0, slot()) >= before, `the pilot gets off and stands on it: it stays where it is, and burns nothing (${(y1 - y0).toFixed(2)} blocks in 30 seconds)`);
  p.location = { x: 0, y: y1 + 2, z: 0 }; await drift(10); on(2.6); await drift(15); on(); await drift(40, on); ok(Math.abs(ship.location.y - y1) < 0.1, "a jump, or half a second over the edge, doesn't drop it");
  p.isSneaking = true; p.look = { x: 0, y: -1, z: 0 }; ok(!(await press(p)) && ship.isValid, "in the air it's never packed up from under your feet");
  p.location = { x: 30, y: 64, z: 0 }; await drift(60); const falls = ship.location.y; await drift(900); ok(falls < y1 - 1 && ship.location.y === FLOOR, "nobody on it: it comes down to the ground");
  p.location = { x: 0, y: FLOOR + 0.69, z: 0.5 }; ok((await press(p)) && !ship.isValid && p.inv.some((x) => x?.typeId === RAFT), "there it's packed up");
  scene(RAFT, 90, []); ship.clearVelocity = () => { ship.v = 0; }; await fly(100); ship.aboard = []; const k = ship.location.y; await fly(60, undefined); crew[0].location = { x: 0, y: ship.location.y + 0.69, z: 0 }; await fly(60); ok(dry() && ship.location.y < k - 1, "out of fuel it sinks with you on it"); }
{ const p = beside(90, [0, 0.7, 0.5], [0, 1, -1.7], RAFT); ok(!(await press(p)) && ship.isValid, "crouch and use the raft's crystal: the game opens the slot"); }
/** The stick: x left, y ahead. */
const stick = (p, x, y) => { p.inputInfo = { getMovementVector: () => ({ x, y }) }; };
// ---- the lift: forward is up, back is down, nothing sideways, and it stays where it was left
{ scene(LIFT, FLOOR, [[FULL, 1]]); const [p] = crew; stick(p, 0, 0); p.getRotation = () => ({ x: -60, y: 0 }); ship.clearVelocity = () => { ship.v = 0; };
  const ride = (ticks) => run(ticks, () => { const l = ship.location; ship.location = { x: l.x, y: Math.max(FLOOR, l.y + ship.v), z: l.z }; ship.isOnGround = ship.location.y === FLOOR; for (const q of ship.aboard) { q.location = { ...ship.location }; q.isOnGround = false; } });
  await ride(40); ok(ship.location.y === FLOOR, "looking up alone does nothing"); stick(p, 0, 1); const ys = [FLOOR]; for (let i = 0; i < 50; i++) { await ride(2); ys.push(ship.location.y); } const gain = ys.slice(1).map((y, i) => y - ys[i]).filter((d) => d > 0); ok(gain[0] < 0.3 && gain[2] > gain[0] && Math.max(...gain) > 0.7, `it pulls away gently (${gain.slice(0, 5).map((d) => d.toFixed(2)).join(", ")} blocks a step)`); const up = ship.location.y - FLOOR; ok(up > 32 && up < 42 && ship.location.x === 0, `forward: it climbs straight up (${up.toFixed(1)} blocks in 5 seconds)`);
  ok(slot() < 100 || bag(p) < 100, "and burns Refined Amethyst on the way");
  stick(p, 0, -1); await ride(40); stick(p, 0, 0); const y0 = ship.location.y; await ride(4); const y1 = ship.location.y; ok(Math.abs(y1 - y0) < 1.2, `it stops in about a block (${Math.abs(y1 - y0).toFixed(2)})`); await ride(100); ok(Math.abs(ship.location.y - y1) < 0.2, "let go: it stays");
  ship.aboard = []; await ride(600); ok(Math.abs(ship.location.y - y1) < 0.2, "nobody on it: it stays where it was left, for a tower");
  p.isSneaking = true; p.look = { x: 0, y: -1, z: 0 }; p.location = { x: 0.3, y: ship.location.y + 0.63, z: 0.3 }; ok(!(await press(p)) && ship.isValid, "in the air it's never packed up from under your feet");
  p.isSneaking = false; ship.aboard = [p]; stick(p, 0, -1); const down = []; for (let i = 0; i < 100; i++) { const was = ship.location.y; await ride(2); if (was - ship.location.y > 0.01) down.push(was - ship.location.y); } ok(Math.abs(ship.location.y - FLOOR) < 0.05 && down.at(-1) < 0.15 && Math.max(...down) > 0.7, `back: it comes back to the ground and lands softly (${down.slice(-5).map((d) => d.toFixed(2)).join(", ")})`);
  scene(LIFT, 80, []); stick(crew[0], 0, 1); ship.clearVelocity = () => { ship.v = 0; }; await ride(300); ok(dry() && ship.location.y < 80 - 3, "out of fuel it won't climb, and sinks with you on it");
  scene(LIFT, FLOOR, [[FULL, 1]]); const q = crew[0], ray = w.dim.getBlockFromRay.bind(w.dim), roof = 75; stick(q, 0, 1); ship.clearVelocity = () => { ship.v = 0; };
  w.dim.getBlockFromRay = (at, d, o) => (d.y > 0 ? (roof >= at.y && roof - at.y <= o.maxDistance ? { block: { location: { x: 0, y: roof, z: 0 } }, face: "Down", faceLocation: { x: 0, y: 0, z: 0 } } : undefined) : ray(at, d, o));
  await ride(200); const top = ship.location.y + 2.8; ok(top <= roof + 0.01 && top > roof - 0.5, `under a roof it stops before its frame goes in (${(roof - top).toFixed(2)} blocks left)`);
  const from = ship.location.y; stick(q, 0, -0.3); await ride(20); const slow = from - ship.location.y; ok(slow > 0.5 && slow < 3, `a small push of the stick moves it slowly (${slow.toFixed(1)} blocks a second)`); }
// ---- the roadster: like a horse, the stick seen from where its driver looks, faster than any horse (14.5 blocks a second), and it hops up a single block with room above it
{ scene(CAR, FLOOR, [[FULL, 1]], []); const [p] = crew; let yaw = 0, vel = { x: 0, y: 0, z: 0 }; ship.isOnGround = true; stick(p, 0, 0);
  p.getRotation = () => ({ x: 0, y: yaw }); ship.getVelocity = () => ({ ...vel }); ship.applyImpulse = (i) => { vel = { x: vel.x + i.x, y: vel.y + i.y, z: vel.z + i.z }; };
  let step = null, high = 1; const down = ship.dimension.getBlockFromRay.bind(ship.dimension);
  ship.dimension.getBlockFromRay = (at, d, o) => { if (d.y) return down(at, d, o); const k = (step - at.z) / (d.z || 1e-9); return step !== null && at.y < FLOOR + high && k >= 0 && k <= o.maxDistance && Math.abs(d.z) > 0.01 ? { block: { location: { x: Math.floor(at.x + d.x * k), y: Math.floor(at.y), z: step } }, face: "North", faceLocation: { x: (at.x + d.x * k) - Math.floor(at.x + d.x * k), y: 0.5, z: 0 } } : undefined; };
  let drag = 1; const HALF = 1.2, facing = (a) => Math.abs(((ship.getRotation().y - a + 900) % 360) - 180) < 1, hits = { n: 0 };
  const drive = async (ticks) => { for (let t = 0; t < ticks; t++) await run(1, () => { const l = ship.location; let y = l.y + vel.y, z = l.z + vel.z * drag;
    if (step !== null && y < FLOOR + 1 && z + HALF > step && z - HALF < step + 1) { if (l.z + HALF <= step + 1e-6) { z = step - HALF; hits.n++; } else if (high === 1) y = FLOOR + 1; }   // the block stops it, unless it's over it
    const floor = step !== null && z + HALF > step && z - HALF < step + 1 ? FLOOR + 1 : FLOOR;
    if (y <= floor) { y = floor; vel.y = 0; } const on = y === floor; vel = { x: vel.x * (on ? 0.546 : 0.91), y: on ? 0 : (vel.y - 0.08) * 0.98, z: vel.z * (on ? 0.546 : 0.91) }; ship.location = { x: l.x + vel.x * drag / (on ? 0.546 : 0.91), y, z }; ship.isOnGround = on; for (const q of ship.aboard) q.location = { ...ship.location }; }); };
  await drive(40); ok(ship.location.z === 0 && ship.location.x === 0, "nobody touches the stick: it stands");
  stick(p, 0, 1); await drive(5); const slow = ship.location.z; await drive(35); const z0 = ship.location.z; await drive(40); const fast = (ship.location.z - z0) / 2; ok(slow < 0.8 && fast > 17 && fast < 19, `forward: it pulls away gently and does ${fast.toFixed(1)} blocks a second`);
  ok(slot() < 100 || bag(p) < 100, "and burns Refined Amethyst while it drives");
  { let real = ship.location, seen = real; Object.defineProperty(ship, "location", { configurable: true, get: () => (system.currentTick % 2 ? seen : (seen = real)), set: (v) => { real = v; } });
    const s0 = real.z; for (let t = 0; t < 40; t++) { vel = { x: 0, y: 0, z: vel.z }; await run(1, () => { real = { x: real.x, y: FLOOR, z: real.z + vel.z }; vel.z *= 0.546; }); } Object.defineProperty(ship, "location", { value: real, writable: true, enumerable: true, configurable: true }); ok((real.z - s0) / 2 > 15, `also where its position only changes every other tick (${((real.z - s0) / 2).toFixed(1)})`); await drive(10); }
  drag = 0.546; await drive(40); const zd = ship.location.z; await drive(40); const real = (ship.location.z - zd) / 2; drag = 1; ok(real > 17 && real < 19, `also where the game slows every push by half: it measures how fast it really goes (${real.toFixed(1)})`); await drive(30);
  stick(p, 0, 0); const z1 = ship.location.z; await drive(40); const out = ship.location.z - z1; await drive(20); ok(out < 6 && ship.location.z - z1 === out, `let go: it stops in ${out.toFixed(1)} blocks`);
  stick(p, 0, -1); await drive(40); ok(ship.location.z < z1 - 5 && facing(0) && ship.props["mcrpg:back"] === 1, "back: it backs up with its nose ahead, and its wheels know"); stick(p, 0, 0); await drive(30); ok(ship.props["mcrpg:back"] === 0, "until it stands");
  const x0 = ship.location.x; stick(p, 1, 0); await drive(40); ok(ship.location.x > x0 + 5 && facing(-90), "left: it turns and drives to the left of where you look"); stick(p, -1, 0); await drive(60); ok(facing(90), "right: to the right");
  yaw = 180; stick(p, 0, 1); await drive(60); ok(facing(180), "it turns to where you look"); yaw = 0; await drive(60); stick(p, 0, 0); await drive(30);
  for (const [name, run_up] of [["the first time, where rolling up fails, by a hop after it was stopped", 50], ["at full speed from then on", 50], ["from a stand right in front of it", 1.3]]) { hits.n = 0; ship.location = { x: ship.location.x, y: FLOOR, z: 0 }; step = Math.ceil(run_up + HALF); vel = { x: 0, y: 0, z: 0 }; stick(p, 0, 1); await drive(90); ok(ship.location.z > step + 2 && (!/from then on/.test(name) || !hits.n), `it gets over a block in its way ${name} (bumped ${hits.n} times)`); stick(p, 0, 0); await drive(30); }
  hits.n = 0; high = 2; ship.location = { x: ship.location.x, y: FLOOR, z: 0 }; step = 30; stick(p, 0, 1); await drive(100); ok(ship.location.y === FLOOR && ship.location.z + HALF <= 30.01, "two blocks high is a wall: it stands in front of it"); stick(p, 0, -1); const w0 = ship.location.z; await drive(15); ok(ship.location.z < w0 - 1, "and backs out at once"); stick(p, 0, 0); await drive(30); step = null;
  stick(p, 0, 1); await drive(30); ship.aboard = []; await drive(20); const z2 = ship.location.z; await drive(40); ok(ship.location.z === z2, "nobody in it: it runs out and stands"); }
// ---- the drill: the same stick, it crawls and digs 3 wide and 3 high ahead, never the floor, bedrock or a chest
{ scene(DRILL, FLOOR, [[FULL, 1]]); const [p] = crew; let yaw = 0, vel = { x: 0, z: 0 }; ship.isOnGround = true; stick(p, 0, 1);
  p.getRotation = () => ({ x: 0, y: yaw }); ship.getVelocity = () => ({ x: vel.x, y: 0, z: vel.z }); ship.applyImpulse = (i) => { vel = { x: vel.x + i.x, z: vel.z + i.z }; };
  const cut = new Set(), at = (l) => `${l.x},${l.y},${l.z}`, BED = "0,65,12", CHEST = "1,64,12";
  ship.dimension.getBlock = (l) => { const k = at(l), solid = l.z >= 2 && l.y >= FLOOR - 1 && l.y <= FLOOR + 4 && !cut.has(k); return { typeId: k === BED ? "minecraft:bedrock" : k === CHEST ? "minecraft:chest" : solid ? "minecraft:stone" : "minecraft:air", isAir: !solid, isLiquid: false, location: l, getComponent: (n) => (k === CHEST && n === "minecraft:inventory" ? {} : undefined) }; };
  ship.dimension.runCommand = (c) => { const m = c.match(/^setblock (-?\d+) (-?\d+) (-?\d+) air destroy$/); if (m) cut.add(`${m[1]},${m[2]},${m[3]}`); };
  const crawl = async (ticks) => { for (let t = 0; t < ticks; t++) await run(1, () => { const l = ship.location; ship.location = { x: l.x + vel.x, y: FLOOR, z: l.z + vel.z }; vel = { x: vel.x * 0.546, z: vel.z * 0.546 }; ship.isOnGround = true; for (const q of ship.aboard) q.location = { ...ship.location }; }); };
  const swing = async (src) => { world.__emit("playerSwingStart", { player: p, swingSource: src }); await crawl(1); }, far = ship.dimension.getBlockFromRay; ship.dimension.getBlockFromRay = (at, d2, o) => (d2.y ? far(at, d2, o) : undefined);
  await crawl(60); ok(!cut.size && !ship.props["mcrpg:dig"] && ship.location.z > 3, "switched off it drives and digs nothing"); ship.location = { x: 0, y: FLOOR, z: 0 };
  { const hops = [], push = ship.applyImpulse; ship.applyImpulse = (i) => { if (i.y) hops.push(i.y); push(i); }; const flat = ship.dimension.getBlockFromRay, wall = (at, d2, o) => { if (d2.y) return far(at, d2, o); const k = ((d2.z > 0 ? 2 : -2) - at.z) / (d2.z || 1e-9); return at.y < FLOOR + 1 && k >= 0 && k <= o.maxDistance ? { block: { location: { x: 0, y: FLOOR, z: d2.z > 0 ? 2 : -3 } }, faceLocation: { x: 0.5, y: 0.5, z: d2.z > 0 ? 0 : 1 } } : undefined; };
    ship.dimension.getBlockFromRay = wall; await crawl(15); ok(hops.length > 0 && cut.size === 0, "off, it hops up a block like the roadster"); ship.location = { x: 0, y: FLOOR, z: 0 }; ship.props["mcrpg:drill"] = 1; stick(p, 0, -1); await crawl(10); hops.length = 0; await crawl(15); ok(hops.length > 0, "and backwards also while it is on");
    ship.props["mcrpg:drill"] = 0; ship.dimension.getBlockFromRay = flat; ship.applyImpulse = push; stick(p, 0, 1); await crawl(10); ship.location = { x: 0, y: FLOOR, z: 0 }; cut.clear(); }
  await swing("Interact"); ok(!ship.props["mcrpg:drill"], "using something doesn't switch it");
  await swing("Attack"); ok(ship.props["mcrpg:drill"] === 1, "an attack switches it on"); for (let i = 0; i < 6; i++) { await crawl(5); await swing("Mine"); } ok(ship.props["mcrpg:drill"] === 1, "holding the button on a block doesn't switch it to and fro");
  { const ev = { player: p, block: {}, cancel: false }; world.__emit("before_playerBreakBlock", ev); await crawl(1); ok(ev.cancel, "nor does its rider break the block"); }
  await crawl(200); ok(ship.getProperty("mcrpg:dig") === 1, "its bit knows when it bites"); const z1 = ship.location.z, ys = [...cut].map((k) => +k.split(",")[1]), xs = [...cut].map((k) => +k.split(",")[0]);
  ok(z1 > 5 && Math.abs(ship.location.x) < 0.01, `it crawls the way you look (${z1.toFixed(1)} blocks in 10 seconds)`);
  ok(cut.size >= 27 && Math.min(...ys) === FLOOR && Math.max(...ys) === FLOOR + 2 && Math.min(...xs) === -1 && Math.max(...xs) === 1, `and digs a tunnel 3 wide and 3 high ahead of it, not the floor (${cut.size} blocks)`);
  ok(!cut.has(BED) && !cut.has(CHEST), "bedrock and a chest stay");
  ok(slot() < 100 || bag(p) < 100, "it burns Refined Amethyst while it drives");
  yaw = 90; await crawl(100); ok(Math.abs(((ship.getRotation().y % 360) + 360) % 360 - 90) < 1 && ship.location.x < -2, "it turns the way you look, and crawls on that way");
  stick(p, 0, 0); await crawl(10); const x1 = ship.location.x; await crawl(60); ok(ship.getProperty("mcrpg:dig") === 0, "and when it does not"); ok(Math.abs(ship.location.x - x1) < 0.3, "let go, it stands");
  const n = cut.size; stick(p, 0, 1); await swing("Attack"); await crawl(40); ok(ship.props["mcrpg:drill"] === 0 && cut.size === n, "a second attack switches it off"); await crawl(1); stick(p, 0, 0); await crawl(10); await swing("Attack"); const x3 = ship.location.x; stick(p, 0, -1); await crawl(60); ok(ship.location.x > x3 + 2 && cut.size === n && !ship.getProperty("mcrpg:dig"), "back: it backs out and digs nothing");
  stick(p, 0, 1); ship.aboard = []; await crawl(10); const x2 = ship.location.x; await crawl(60); ok(Math.abs(ship.location.x - x2) < 0.3, "nobody on it: it stands"); }
const PROBS = [...problems()].filter((x) => !/loot|crystal/i.test(x)); ok(!PROBS.length, `nothing Minecraft would refuse ${PROBS.slice(0, 4).join(" | ")}`);
console.log(fails ? `${fails} FAILED` : "all passed"); process.exit(fails ? 1 : 0);
