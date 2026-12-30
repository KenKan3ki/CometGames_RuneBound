// 0.66.0 How the flying summons and the hawk fly (engine/helper_fly.js), and the four shots (engine/helper_bolts.js), in places made of blocks.
// The game's part is modelled: a push adds to the speed, the air takes 9% of it each tick, blocks stop a body. Whether it looks right is only seen in the game.
// Run: sh run_node.sh t_flight.mjs [-v]
import { readFileSync, readdirSync } from "node:fs";
import { addMob, addPlayer, newWorld, problems, run, system, world } from "./strict.mjs";
await import("./s/main.js");
const S = await import("./s/engine/summons.js"), O = await import("./s/engine/orders.js"), C = await import("./s/engine/classes.js"), { forget } = await import("./s/engine/state.js"), { KINDS, PREY, __test: { fights } } = await import("./s/engine/helper_fight.js"), { BOLTS, __test: { bolts } } = await import("./s/engine/helper_bolts.js"), { FLY } = await import("./s/engine/helper_fly.js");
const V = process.argv.includes("-v"); let bad = 0, good = 0; const ok = (c, m) => { if (c) { good++; if (V) console.log("ok  ", m); } else { bad++; console.log("FAIL", m); } };
const DIR = process.env.RB_ITEMS + "/../entities", FILES = {}; for (const f of readdirSync(DIR)) { const e = JSON.parse(readFileSync(`${DIR}/${f}`, "utf8").replace(/^\s*\/\/.*$/gm, ""))["minecraft:entity"]; FILES[e.description.identifier] = e; }
const FLYERS = Object.keys(KINDS).filter((id) => KINDS[id].fly), HAWK = "mcrpg:hawk", MANTA = "mcrpg:sky_manta";
let W, p, heard, edge, solid;   // solid(x, y, z): is there a block
const len = (a) => Math.hypot(a.x, a.y, a.z), sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const body = (e) => ({ center: { x: e.location.x, y: e.location.y + e.box.h / 2, z: e.location.z }, extent: { x: e.box.w / 2, y: e.box.h / 2, z: e.box.w / 2 } });
const dress = (e, w, h) => { e.box = { w, h }; e.mv = { x: 0, y: 0, z: 0 }; e.getAABB = () => body(e); e.getVelocity = () => ({ ...e.mv }); return e; };
async function scene({ blocks = () => false, grass = false, cls = "summoner" } = {}) {
  for (const x of W?.entities ?? []) x.isValid = false; fights.clear(); bolts.clear();
  W = newWorld({ wall: 1e6 }); await run(1); edge = 1e9; heard = []; solid = (x, y, z) => y < 64 || blocks(Math.floor(x), Math.floor(y), Math.floor(z));
  p = dress(addPlayer("me", 0, 0), 0.6, 1.8); W.players = [p]; forget("me"); p.dp["mcrpg:class"] = cls; p.dp["mcrpg:prog"] = JSON.stringify({ [cls]: { lvl: 5, xp: 0 } }); p.dp["mcrpg:started"] = true; p.playSound = () => {}; C.setRes(p, cls, 1e6);
  W.dim.getBlockFromRay = (from, dir, { maxDistance, includePassableBlocks = true }) => { const l = len(dir); for (let t = 0; t <= maxDistance; t += 0.05) { const q = { x: from.x + dir.x / l * t, y: from.y + dir.y / l * t, z: from.z + dir.z / l * t }; if (Math.abs(q.z) > edge) throw new Error("LocationInUnloadedChunkError"); if (solid(q.x, q.y, q.z) || (grass && includePassableBlocks && q.y < 65)) return { block: { typeId: "x", isLiquid: false, location: { x: Math.floor(q.x), y: Math.floor(q.y), z: Math.floor(q.z) } }, face: "Up", faceLocation: { x: 0, y: 0, z: 0 } }; } return undefined; };
  W.dim.getBlock = (l) => { const s = solid(l.x, l.y, l.z); return { isAir: !s, isSolid: s, isLiquid: false, location: l }; };
  const sound = W.dim.playSound; W.dim.playSound = (id, ...a) => { heard.push(id); return sound.call(W.dim, id, ...a); };
}
/** A flying helper of yours, with the game's part of its flight; keeps the worst that happened. */
function flyer(id, at = { x: 2, y: 64, z: 0 }) {
  let e; if (id === HAWK) { e = W.dim.spawnEntity(id, at); e.owner = "me"; e.dp["mcrpg:owner"] = "me"; const c = e.getComponent.bind(e); e.getComponent = (n) => (n === "minecraft:is_tamed" ? {} : c(n)); } else e = S.summon(p, id, at);
  const b = FILES[id].components["minecraft:collision_box"], s = FILES[id].components["minecraft:scale"]?.value ?? 1; dress(e, b.width * s, b.height * s); e.max = e.hp = 500; e.up = id !== HAWK; e.isOnGround = id === HAWK; e.told = []; e.jerk = 0; e.spin = 0;
  const tell = e.triggerEvent.bind(e); e.triggerEvent = (n) => { e.told.push(n); if (n === "mcrpg:take_off") e.up = true; if (n === "mcrpg:land") e.up = false; tell(n); }; e.pushed = 0;
  e.applyImpulse = (v) => { e.pushed++; e.mv = { x: e.mv.x + v.x, y: e.mv.y + v.y, z: e.mv.z + v.z }; }; return e;
}
const free = (e, l) => { const w = e.box.w / 2 - 0.01; for (const x of [-w, w]) for (const z of [-w, w]) for (let y = 0.01; y <= e.box.h; y += Math.min(0.45, e.box.h - 0.02)) if (solid(l.x + x, l.y + y, l.z + z)) return false; return true; };
function carry(e) {
  if (!e.isValid || e.dead) return; const was = e.moved ?? { x: 0, y: 0, z: 0 }, from = { ...e.location };
  if (!e.up) e.mv = { x: 0, y: Math.max(-1, e.mv.y - 0.08), z: 0 };
  e.isOnGround = false;
  for (const k of ["x", "y", "z"]) { const l = { ...e.location, [k]: e.location[k] + e.mv[k] }; if (free(e, l) || !free(e, e.location)) e.location = l; else { if (k === "y" && e.mv.y <= 0) { e.isOnGround = true; if (!free(e, { ...e.location, y: e.location.y - 0.02 })) e.location.y = Math.round(e.location.y * 100) / 100; } e.mv[k] = 0; } }
  e.moved = sub(e.location, from); if (e.up) e.jerk = Math.max(e.jerk, len(sub(e.moved, was)));
  const y = e.getRotation().y; if (e.yaw !== undefined) { const d = Math.abs(((y - e.yaw + 540) % 360 + 360) % 360 - 180); e.spin = Math.max(e.spin, d); } e.yaw = y;
  e.mv = { x: e.mv.x * 0.91, y: e.mv.y * 0.91, z: e.mv.z * 0.91 };
}
const zombie = (n, x, z, o = {}) => dress(addMob(n, x, z, { max: 5000, type: "minecraft:zombie", families: ["monster"], ...o }), 0.6, 1.9), short = (id) => id.replace("mcrpg:", "");
const away = (e, q = p) => Math.hypot(e.location.x - q.location.x, e.location.z - q.location.z), hit = (z) => z.applyDamage(1, { cause: "entityAttack", damagingEntity: p });
const HEALTHY = (id) => !FILES[id].components["minecraft:navigation.fly"] || id === MANTA;

for (const id of FLYERS) {
  const n = short(id), c = FILES[id].components, still = [c, ...Object.values(FILES[id].component_groups).filter((_, i) => Object.keys(FILES[id].component_groups)[i] !== "mcrpg:hawk_wild")];
  ok(HEALTHY(id) && still.every((g) => !g["minecraft:behavior.random_hover"] && !g["minecraft:behavior.follow_owner"] && !g["minecraft:behavior.delayed_attack"]), `${n}: nothing of the game's flies it beside the script`);
  // it follows you: you walk, run, stop
  await scene(); { const e = flyer(id); await run(70, () => carry(e)); e.jerk = e.spin = 0; let most = 0; const walk = async (v, t) => run(t, () => { p.location = { ...p.location, z: p.location.z + v }; carry(e); most = Math.max(most, away(e)); });
    await walk(0.216, 160); ok(most < 9 && !e.tpd, `${n} keeps up while you walk (${most.toFixed(1)} blocks behind at most)`); await walk(0.28, 200); ok(most < 12, `${n} keeps up while you run (${most.toFixed(1)})`);
    await walk(0, 160); ok(away(e) < 5, `${n} is with you when you stop (${away(e).toFixed(1)})`); const l = { ...e.location }; let far = 0; await run(100, () => { carry(e); far = Math.max(far, len(sub(e.location, l))); });
    ok(far < 0.8, `${n} stays calm while you stand (${far.toFixed(2)})`); if (id === HAWK) ok(e.isOnGround && !e.up, "the hawk has come down beside you"); else ok(e.location.y > 65 && e.location.y < 67.5, `${n} hangs in the air at ${(e.location.y - 64).toFixed(1)}`);
    ok(e.jerk < 0.14 && e.spin <= FLY.turn + 0.01, `${n}: no jerk and no sudden turn (${e.jerk.toFixed(3)}, ${e.spin.toFixed(0)})`);
    if (id !== HAWK) { p.getRotation = () => ({ x: 0, y: 77 }); await run(120, () => carry(e)); const to = Math.atan2(-(e.location.x - p.location.x), e.location.z - p.location.z) * 180 / Math.PI, off = Math.abs(((to - 77 + 540) % 360 + 360) % 360 - 180); ok(off > 40, `${n} keeps out of your eyes (${off.toFixed(0)} degrees beside where you look)`); }
    p.location = { x: 60, y: 64, z: 0 }; await run(3, () => carry(e)); ok(away(e) < 6, `${n} comes along when you're suddenly far away (${away(e).toFixed(1)})`);
    p.dimension = { ...W.dim, id: "nether" }; const at = { ...e.location }; await run(60, () => carry(e)); ok(e.isValid && len(sub(e.location, at)) < 4, `${n}: you went to the Nether, it waits`); p.dimension = W.dim; }
  // a low cave: two blocks high, and a house
  for (const [where, blocks] of [["a tunnel two blocks high", (x, y, z) => y >= 66 || Math.abs(x) > 1], ["a room three blocks high", (x, y, z) => y >= 67 || Math.abs(x) > 3]]) { await scene({ blocks }); const e = flyer(id, { x: 0, y: 64, z: 1.5 }); await run(70, () => carry(e)); let jumps = 0; const tp = e.teleport.bind(e); e.teleport = (...a) => { jumps++; tp(...a); };
    await run(300, (i) => { if (i < 200) p.location = { ...p.location, z: p.location.z + 0.15 }; carry(e); }); ok(away(e) < 8 && jumps <= 4, `${n} comes along in ${where} (${away(e).toFixed(1)} away, brought along ${jumps} times)`); }
  if (id === MANTA) continue;
  // a fight: one that walks away, a wall between, under a roof, dead in the middle of the dive, you leave
  await scene(); { const e = flyer(id), z = zombie("z", 0, 8); hit(z); await run(75, () => { hit(z); carry(e); }); let first, t0 = z.hp; e.jerk = 0; await run(240, (i) => { z.location = { ...z.location, z: z.location.z + 0.06 }; if (i % 60 === 0) hit(z); p.location = { ...p.location, z: p.location.z + 0.06 }; carry(e); if (z.last?.damagingEntity === e) first ??= i; });
    ok(first !== undefined && first < 100, `${n} gets to one that walks away and hurts it (after ${first} ticks)`); ok(e.jerk < 0.2, `${n}: no jerk in the fight (${e.jerk.toFixed(3)})`); if (!KINDS[id].fly.hold) ok(away(e, z) < 4, `${n} is at its enemy (${away(e, z).toFixed(1)})`); else ok(away(e, z) < KINDS[id].fly.hold + 3, `${n} circles its enemy (${away(e, z).toFixed(1)})`);
    if (id !== HAWK) { const from = e.getProperty("mcrpg:hunt"); O.setOrder(p, "defend", [e]); const hp = z.hp, told = e.told.at(-1); ok(from && e.getProperty("mcrpg:hunt") === false && e.getProperty("mcrpg:strike") === false && !z.hasTag(PREY) && e.told.includes("mcrpg:cease"), `${n} lets go on the very tick you switch (${told})`); await run(100, () => carry(e)); ok(z.hp === hp && away(e) < 9, `${n} doesn't touch it any more and is back with you (${hp - z.hp}, ${away(e).toFixed(1)})`); }
    else { z.hp = 0; z.die(); await run(3, () => carry(e)); ok(!e.getProperty("mcrpg:hunt"), "the hawk stops when its enemy is dead"); await run(160, () => carry(e)); ok(away(e) < 5 && e.isOnGround, `and comes back down to you (${away(e).toFixed(1)})`); } }
  await scene({ blocks: (x, y, z) => z === 6 && y < 67 }); { const e = flyer(id, { x: 0, y: 64, z: 2 }), z = zombie("z", 0, 9); await run(75, () => { hit(z); carry(e); }); await run(300, (i) => { if (i % 60 === 0) hit(z); carry(e); }); ok(free(e, e.location) && e.isValid, `${n}: a wall three blocks high between them, it isn't stuck in it`); ok(!heard.some((x) => /death|hurt/.test(x) && x !== "game.player.hurt"), `${n}: no sound of dying shots`); }
  await scene({ blocks: (x, y, z) => y === 67 && z > 4 && z < 13 }); { const e = flyer(id, { x: 0, y: 64, z: 2 }), z = zombie("z", 0, 9); let got = 0; const was = z.applyDamage.bind(z); z.applyDamage = (a, o) => { if (o?.damagingEntity === e) got++; return was(a, o); }; await run(75, () => { hit(z); carry(e); }); await run(300, (i) => { if (i % 60 === 0) hit(z); carry(e); }); ok(got >= 3, `${n} hurts one under a low roof (${got} hits)`); }
  // the edge of the loaded world: every look past it throws
  await scene(); { const e = flyer(id), z = zombie("z", 0, 10); await run(75, () => { hit(z); carry(e); }); edge = 7; await run(120, (i) => { if (i % 60 === 0) hit(z); carry(e); }); edge = 1e9; ok(e.isValid && fights.has(e.id), `${n} gets over the edge of the loaded world`); }
}
// two at one enemy keep apart
for (const id of ["mcrpg:storm_raven", "mcrpg:wisp"]) { await scene(); const a = flyer(id, { x: 1, y: 64, z: 1 }), b = flyer(id, { x: 1.1, y: 64, z: 1 }), z = zombie("z", 0, 8); await run(120, () => { carry(a); carry(b); }); let inside = 0; await run(200, () => { carry(a); carry(b); if (away(a, b) < 0.3 && Math.abs(a.location.y - b.location.y) < 0.3) inside++; }); ok(inside < 30 && z.hp < z.max, `two of ${short(id)} at one enemy: inside each other for ${inside} of 200 ticks`); }
// standby, the manta's rider, the hawk that sits
await scene(); { const e = flyer("mcrpg:storm_raven"); await run(100, () => carry(e)); O.setOrder(p, "standby", [e]); await run(5); const n = e.pushed, l = { ...e.location }; p.location = { x: 0, y: 64, z: 12 }; await run(60, () => carry(e)); ok(e.pushed === n && len(sub(e.location, l)) < 1.5, "on standby nobody pushes it"); }
await scene(); { const e = flyer(MANTA); await run(100, () => carry(e)); const riders = [p], c = e.getComponent.bind(e); e.getComponent = (n) => (n === "minecraft:rideable" ? { getRiders: () => riders } : c(n)); await run(2); const n = e.pushed; await run(60, () => carry(e)); ok(e.pushed === n, "with you on its back the script leaves the manta alone"); riders.length = 0; await run(40, () => carry(e)); ok(e.pushed > n, "and flies it again when you got off"); }
await scene(); { const e = flyer(HAWK); await run(100, () => carry(e)); e.setProperty("mcrpg:sits", true); const z = zombie("z", 0, 4); hit(z); p.location = { x: 0, y: 64, z: 18 }; const n = e.pushed; await run(100, () => { hit(z); carry(e); }); ok(e.pushed === n && !e.getProperty("mcrpg:hunt") && e.isOnGround, "a hawk that sits stays, and leaves your enemy alone"); z.isValid = false; e.setProperty("mcrpg:sits", false); await run(160, () => carry(e)); ok(away(e) < 6, `told to stand up it comes (${away(e).toFixed(1)})`); }
{ const j = FILES[HAWK], s = j.component_groups["mcrpg:hawk_tame"]["minecraft:sittable"]; ok([s.sit_event.event, s.stand_event.event].every((x) => j.events[x].set_property), "sitting down and standing up tell the script"); ok(j.component_groups["mcrpg:hawk_wild"]["minecraft:navigation.fly"] && j.component_groups["mcrpg:hawk_wild"]["minecraft:movement"].value > 0, "a wild hawk still flies the game's way"); }

// ---- the shots ----
for (const [id, bolt] of [["mcrpg:wisp", "mcrpg:wisp_bolt"], ["mcrpg:ember_imp", "mcrpg:ember_bolt"], ["mcrpg:frost_sprite", "mcrpg:frost_shard"], ["mcrpg:rune_sentinel", "mcrpg:rune_bolt"]]) {
  const n = short(id), f = FILES[bolt]; ok(!f.components["minecraft:projectile"] && f.components["minecraft:damage_sensor"].triggers[0].deals_damage === false && f.components["minecraft:physics"].has_collision === false, `${short(bolt)}: nothing can hurt it, so nothing can kill it out loud`);
  const shots = []; const watch = () => { const old = W.dim.spawnEntity; W.dim.spawnEntity = (t, at) => { const e = old.call(W.dim, t, at); if (t === bolt) { dress(e, 0.01, 0.01); shots.push({ e, at }); } return e; }; };
  await scene({ grass: true }); watch(); { const e = id === "mcrpg:wisp" || id === "mcrpg:frost_sprite" ? flyer(id) : dress(S.summon(p, id, { x: 1, y: 64, z: 1 }), 0.6, 1.2); e.max = e.hp = 500; const z = zombie("z", 1, 8); await run(260, () => { if (KINDS[id].fly) carry(e); });
    ok(shots.length >= 3 && shots.every((s) => s.at.y > 64.4), `${n}: its shots start clear of the ground (${Math.min(...shots.map((s) => s.at.y - 64)).toFixed(2)})`); ok(z.max - z.hp >= 3 * 5, `${n}: tall grass doesn't stop them (${z.max - z.hp})`); }
  shots.length = 0; await scene({ blocks: (x, y, z) => z === 5 && y < 90 }); watch(); { const e = dress(S.summon(p, id, { x: 1, y: 64, z: 1 }), 0.6, 1.2), z = zombie("z", 1, 8); hit(z); await run(200, () => hit(z)); ok(!shots.length && e.isValid, `${n} doesn't shoot at one behind a wall (${shots.length})`); }
  shots.length = 0; let wall = false; await scene({ blocks: (x, y, z) => wall && z === 5 }); watch(); { dress(S.summon(p, id, { x: 1, y: 64, z: 1 }), 0.6, 1.2); const z = zombie("z", 1, 9); await run(150, () => { if (shots.length) wall = true; }); const h = heard.length; await run(40); ok(shots.length && shots.every((s) => !s.e.isValid) && !shots.some((s) => s.e.dead) && z.hp === z.max && heard.length === h, `${n}: a block in the way ends its shot without a sound (${shots.length}, ${z.max - z.hp})`); }
}
const l = problems(); ok(!l.length, `nothing here that Minecraft would refuse: ${l.slice(0, 5).join(" | ")}`);
console.log(`${good} checks passed, ${bad} FAILED`); process.exit(bad ? 1 : 0);
