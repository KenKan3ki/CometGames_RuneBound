// 0.73.0 checks: the rune ships burn Refined Amethyst, a dry one floats down with everybody in it, and the airship's chest. All of it through the game loop, as in the game.
// The chest itself is Minecraft's (container_type chest_boat) and can only be tried there. Run: sh run_node.sh t_ship_fuel.mjs
import { ItemStack, addPlayer, newWorld, problems, run, system, world } from "./strict.mjs";
await import("./s/main.js");
const { FULL, USED, EMPTY, fuelOf } = await import("./s/engine/fuel.js"), { atChest } = await import("./s/engine/ships.js"), { forget } = await import("./s/engine/state.js");
let fails = 0; const ok = (c, m) => { console.log(c ? "ok  " : "FAIL", m); if (!c) fails++; };
globalThis.__durable = { [USED]: 1000, [EMPTY]: 1000 };
const T0 = 1.8e12; Date.now = () => T0 + system.currentTick * 50;
const PLANE = "mcrpg:rune_plane", AIRSHIP = "mcrpg:rune_airship", FLOOR = 64;
let w, ship, crew, went;
/** A ship over a floor at y 64, and players aboard. `items`: what each one carries. It flies as its component groups say: at full speed, or with none at all. */
function scene(type, y, ...items) {
  w = newWorld({ wall: 1e6 }); w.dim.heightRange = { min: -64, max: 320 }; went = 0;
  crew = items.map((bag, i) => { forget(`p${i}`); const p = addPlayer(`p${i}`); p.dp["mcrpg:started"] = true; bag.forEach((it, k) => { p.inv[k] = it && new ItemStack(...it); }); return p; });
  w.players = [...crew]; const mob = w.dim.spawnEntity(type, { x: 0, y, z: 0 }); ship = mob; mob.families = ["rune_ship"];
  const slots = Array(27).fill(undefined);
  Object.assign(mob, { props: { "mcrpg:height": 0, "mcrpg:fuel": 2, "mcrpg:chest": 0 }, events: [], v: 0, aboard: [...crew], isOnGround: false, box: slots,
    getComponent: (n) => (n === "minecraft:rideable" ? { getRiders: () => mob.aboard } : n === "minecraft:inventory" ? { container: { size: 27, get emptySlotsCount() { return slots.filter((x) => !x).length; } } } : undefined),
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
const fuel = () => ship.props["mcrpg:fuel"], bag = (p) => Math.round(fuelOf(p, 0));

// ---- how far a crystal goes
for (const [type, speed, minutes, blocks] of [[PLANE, 13 / 20, 5, 3900], [AIRSHIP, 5.8 / 20, 10, 3480]]) {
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
await fly(200, { x: 0.3, y: 0 }); ok(bag(crew[0]) < 100, "running along the ground does");
scene(PLANE, 90, [[FULL, 1]]); ship.aboard = []; await fly(300); ok(bag(crew[0]) === 100 && ship.location.y < 90, "an empty one comes down and burns nothing");
scene(PLANE, FLOOR, []); await fly(45, { x: 0, y: 0.4 }); ok(dry() && fuel() === 0 && ship.location.y < FLOOR + 14, "without a crystal it doesn't get off the ground, or only just");
// ---- waking up again
crew[0].inv[3] = new ItemStack(FULL, 1); await fly(45); ok(!dry() && fuel() === 2, "a crystal in the bag wakes it");
scene(AIRSHIP, 80, [[FULL, 1]]); await fly(20 * 640); const n = ship.events.length; await fly(20 * 120); ok(dry() && ship.events.length === n, `a drop that came back by itself doesn't make it hop (${ship.events.join(", ")})`);
await fly(20 * 240); ok(!dry(), "with a tenth of a crystal it flies again");
// ---- who pays
scene(AIRSHIP, 100, [[FULL, 1]], [[FULL, 2]]); await fly(20 * 60, { x: 0.29, y: 0 }); ok(bag(crew[0]) < 95 && bag(crew[1]) === 200, "the pilot's crystals go first");
scene(AIRSHIP, 100, [], [[FULL, 2]]); await fly(20 * 60, { x: 0.29, y: 0 }); ok(!dry() && bag(crew[1]) < 195, "then a friend's, before everybody has to come down");
scene(AIRSHIP, 100, []); crew[0].getGameMode = () => "Creative"; await fly(20 * 60, { x: 0.29, y: 0 }); ok(!dry() && fuel() === 2, "in creative it needs none");
// ---- over the void
scene(AIRSHIP, 20, []); w.floor = -999; w.dim.heightRange = { min: 0, max: 256 }; w.dim.getBlockFromRay = () => undefined; await fly(1200); ok(ship.location.y > 0 && ship.location.y < 5, `over the void it stops above the bottom, and nobody and no chest is lost (y ${ship.location.y.toFixed(1)})`);

// ---- the chest
const press = async (p, item) => { const ev = { player: p, target: ship, itemStack: item, cancel: false }; world.__emit("before_playerInteractWithEntity", ev); await run(2); await run(2); return ev.cancel; };
/** Somebody beside the ship who looks at a place on it: blocks to the left, up and forward from its middle. */
function beside(yaw, from, [l, u, f]) {
  scene(AIRSHIP, FLOOR, []); ship.aboard = []; ship.isOnGround = true; ship.rot = { x: 0, y: yaw }; const r = yaw * Math.PI / 180, put = (a, b, c) => ({ x: a * Math.cos(r) - c * Math.sin(r), y: FLOOR + b, z: a * Math.sin(r) + c * Math.cos(r) });
  const p = crew[0], at = put(l, u, f); p.isSneaking = true; p.location = put(...from); const h = p.getHeadLocation(), d = { x: at.x - h.x, y: at.y - h.y, z: at.z - h.z }, len = Math.hypot(d.x, d.y, d.z); p.look = { x: d.x / len, y: d.y / len, z: d.z / len }; return p;
}
const CHEST = [0.44, 1.4, 1.6], STERN = [0, 1, -2.6], packed = (p) => p.inv.some((x) => x?.typeId === AIRSHIP);
ok([0, 90, 200, -45].every((yaw) => [[3, 0, 1.6], [-3, 0, 1.6], [3, 0, 0], [0.4, 0, 5]].every((from) => atChest(beside(yaw, from, CHEST), ship))), "looking at the chest counts from every side, whichever way the ship stands");
ok([0, 90, 200, -45].every((yaw) => !atChest(beside(yaw, [3, 0, -2.6], STERN), ship) && !atChest(beside(yaw, [-3, 0, 0], [-1.5, 0.5, 0.2]), ship) && !atChest(beside(yaw, [3, 0, 1.6], [6, 1, 1.6]), ship)), "the stern, the other side's hull and looking away don't");
{ const p = beside(90, [3, 0, 1.6], CHEST); ok(!(await press(p)) && ship.isValid && ship.props["mcrpg:chest"] === 1, "crouch and use the chest: the game opens it, the lid goes up"); await run(60); ok(ship.props["mcrpg:chest"] === 1, "it stays up while you stand still");
  p.rot = { x: 3, y: 20 }; await run(3); ok(ship.props["mcrpg:chest"] === 0, "and falls when you turn or walk away"); }
{ const p = beside(0, [3, 0, -2.6], STERN); p.isSneaking = false; ok(!(await press(p)) && ship.isValid && !ship.props["mcrpg:chest"], "without crouching you get on: nothing of ours happens"); }
{ const p = beside(0, [3, 0, -2.6], STERN); ship.box[5] = new ItemStack("minecraft:diamond", 3); ok(!(await press(p)) && ship.isValid && !packed(p) && ship.props["mcrpg:chest"] === 1, "with something in the chest it's never packed up: the chest opens instead"); }
{ const p = beside(0, [3, 0, -2.6], STERN); ok(!(await press(p, new ItemStack("minecraft:stick", 1))) && ship.isValid, "nor with something in your hand"); }
{ const p = beside(0, [3, 0, -2.6], STERN); ship.aboard = [addPlayer("bob")]; ok(!(await press(p)) && ship.isValid, "nor under somebody"); }
{ const p = beside(0, [3, 0, -2.6], STERN); const c = await press(p); ok(c && !ship.isValid && packed(p), "empty hand, empty chest, the hull: packed up, and it's in your bag"); }
{ const p = beside(0, [3, 0, -2.6], STERN); const ev = { player: p, target: ship, cancel: false }; world.__emit("before_playerInteractWithEntity", ev); const put = ship.box; const was = ship.getComponent; ship.getComponent = (n) => { if (n === "minecraft:inventory" && ev.cancel) put[0] = new ItemStack("minecraft:diamond", 1); return was(n); }; await run(4); ok(ship.isValid && put[0] && !packed(p), "somebody puts a diamond in at that very moment: it stays"); }
{ scene(AIRSHIP, FLOOR, []); ship.props["mcrpg:chest"] = 1; await run(25); ok(ship.props["mcrpg:chest"] === 0, "a lid left up when the world closed is shut again"); }
const PROBS = [...problems()].filter((x) => !/loot|crystal/i.test(x)); ok(!PROBS.length, `nothing Minecraft would refuse ${PROBS.slice(0, 4).join(" | ")}`);
console.log(fails ? `${fails} FAILED` : "all passed"); process.exit(fails ? 1 : 0);
