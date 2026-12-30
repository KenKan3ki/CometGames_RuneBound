// 0.49.0 checks: trinkets with charges. Each one works, takes a charge, does nothing at zero, fills by itself and faster at its source,
// keeps its charges over a rejoin, and leaves your party alone. Run: sh run_node.sh t_trinkets.mjs
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { ItemStack, addMob, addPlayer, newWorld, problems, run, system, world } from "./strict.mjs";
const file = (id) => JSON.parse(readFileSync(`${process.env.RB_ITEMS}/${id.split(":")[1]}.json`, "utf8"))["minecraft:item"].components;
await import("./s/main.js");
const { TRINKETS, useTrinket } = await import("./s/engine/relics.js"), CH = await import("./s/engine/charges.js"), { itemLore } = await import("./s/engine/lore.js");
const { forget, st } = await import("./s/engine/state.js"), C = await import("./s/engine/classes.js");
let fails = 0; const ok = (c, m) => { console.log(c ? "ok  " : "FAIL", m); if (!c) fails++; };
const charged = Object.entries(TRINKETS).filter(([, t]) => t.charges);
globalThis.__durable = Object.fromEntries(charged.map(([id]) => [id, file(id)["minecraft:durability"].max_durability]));
// ---- a clock, night and weather, blocks
let skew = 0; const T0 = 1.8e12; Date.now = () => T0 + system.currentTick * 50 + skew;
let hour = 6000; world.getTimeOfDay = () => hour; const wdp = {}; world.setDynamicProperty = (k, v) => { wdp[k] = v; }; world.getDynamicProperty = (k) => wdp[k];
world.getDimension = (id) => { const d = w.dims?.[id]; if (!d) throw new Error(`no dimension ${id}`); return d; };
let w, p, marks;
function scene() {
  w = newWorld({ wall: 60 }); marks = []; for (const n of ["me", "a"]) forget(n); w.blocks = {}; w.roof = undefined;
  const solidAt = w.dim.getBlock; w.dim.getBlock = (l) => { const t = w.blocks[`${l.x},${l.y},${l.z}`]; return t ? { typeId: t, isAir: false, location: l } : solidAt(l); };
  w.dim.getTopmostBlock = () => ({ location: { y: w.roof ?? 63 } }); w.dims = { overworld: w.dim };
  p = addPlayer("me"); w.players = [p]; p.dp["mcrpg:started"] = true; p.isInWater = false; hour = 6000; delete wdp["mcrpg:weather"];
  p.spawnParticle = (id, l) => { if (!Number.isFinite(l.x + l.y + l.z)) throw new Error("bad mark"); marks.push({ at: system.currentTick, ...l }); };
}
const give = (id, slot = 0) => { p.inv[slot] = new ItemStack(id); p.selectedSlotIndex = slot; };
const use = (slot = p.selectedSlotIndex) => { p.selectedSlotIndex = slot; world.__emit("itemUse", { source: p, itemStack: p.inv[slot].clone() }); };
const left = (id, who = p) => Math.floor(CH.chargesOf(who, TRINKETS, id) + 1e-6);
const bar = (slot = 0) => 1 - (p.inv[slot].damage ?? 0) / 1000;
const says = (re) => p.msgs.some((m) => re.test(m.replace(/§./g, "").replace(/\n/g, " ")));
/** Let `s` seconds go by, a tick at a time only where it matters: the clock jumps, then the game runs 2 seconds. */
const pass = async (s) => { skew += (s - 2) * 1000; await run(40); };
/** What each one needs to have something to do, and what shows that it worked. */
const SETUP = {
  "mcrpg:tide_pearl": [() => {}, () => p.fx.conduit_power?.duration === 1200],
  "mcrpg:magpie_hook": [() => { addMob("drop", 3, 5, { type: "minecraft:item", families: ["inanimate"] }).applyImpulse = function (v) { this.location = { x: this.location.x + v.x, y: 64, z: this.location.z + v.z }; }; }, () => { const d = w.entities.find((e) => e.name === "drop"); return Math.hypot(d.location.x, d.location.z) < 1.6; }],
  "mcrpg:echo_bell": [() => { addMob("z", 0, 10); }, () => marks.length > 5],
  "mcrpg:vine_hook": [() => { p.look = { x: 0, y: -0.09, z: 0.996 }; }, () => p.location.z > 5],
  "mcrpg:ender_anchor": [async () => { use(); await run(10); p.location = { x: 30, y: 64, z: 3 }; }, () => Math.abs(p.location.x) < 0.1],
  "mcrpg:blood_chalice": [() => { C.setClass(p, "mage"); p.dp["mcrpg:mana"] = 0; }, () => p.hp === 16],
  "mcrpg:ember_lantern": [() => {}, () => p.fx.fire_resistance?.duration === 1200 && p.fx.night_vision],
  "mcrpg:evoker_signet": [() => {}, () => p.fx.resistance?.amplifier === 1],
  "mcrpg:frostheart": [() => { addMob("z", 0, 3); }, () => w.entities.find((e) => e.name === "z").hp < 40],
  "mcrpg:raven_feather": [() => {}, () => p.fx.slow_falling?.duration === 400],
  "mcrpg:storm_jar": [() => { addMob("z", 0, 6); }, () => w.entities.find((e) => e.name === "z").hp < 40],
};
// ---- the files say the same as the code
ok(charged.length === 12 && !TRINKETS["mcrpg:star_compass"].charges && TRINKETS["mcrpg:jack_bomb"].one && TRINKETS["mcrpg:plague_vial"].one, "12 trinkets have charges; the Star Compass never runs out; Jack Bomb and Plague Vial are used up");
for (const [id, t] of charged) {
  const c = file(id), l = itemLore(id).join(" ").replace(/§./g, "");
  ok(c["minecraft:durability"]?.damage_chance.max === 0 && !c["minecraft:cooldown"] && c["minecraft:max_stack_size"] === 1 && t.name === c["minecraft:display_name"].value && CH.SOURCES[t.mana] && l.includes(`Charges: ${t.charges}`), `${t.name}: item file, name, source and lore agree`);
}
// ---- each one you right-click: works, takes one, nothing at zero
for (const [id, t] of charged.filter(([, x]) => !x.passive)) {
  scene(); give(id); await run(25); ok(left(id) === t.charges && bar() === 1 && !("mcrpg:charge" in p.inv[0].dp), `${t.name}: a new one is full`);
  await SETUP[id][0](); await run(10); use(); await run(45);
  ok(SETUP[id][1](), `${t.name}: it works`); ok(left(id) === t.charges - 1 && Math.abs(bar() - (t.charges - 1) / t.charges) < 0.01, `${t.name}: one charge gone, the bar shows ${t.charges - 1} of ${t.charges}`);
  ok(says(new RegExp(`${t.name}: ${t.charges - 1} of ${t.charges} charges left`)), `${t.name}: it says what's left`);
  // empty it by hand, then press
  p.inv[0].dp["mcrpg:charge"] = JSON.stringify({ c: 0, t: Date.now() }); st(p).charging = {}; await run(25);
  ok(Math.abs(bar() - 0.02) < 1e-9, `${t.name}: empty shows a sliver, and the item can't break`);
  p.fx = {}; p.hp = 20; p.location = { x: 0, y: 64, z: 0 }; p.msgs.length = 0; const n = w.log.length; use(); await run(12);
  ok(!p.msgs.length && !w.log.slice(n).some((l) => ["fx", "tp", "kb", "dmg", "sethp"].includes(l[2])), `${t.name}: at zero it only fizzes, with no text`);
}
// ---- charges come back: alone, faster at the source, and the time is right
const SOURCE = {
  water: () => { p.isInWater = true; }, metal: () => { w.blocks["2,64,1"] = "minecraft:iron_block"; }, crystal: () => { w.blocks["-3,65,0"] = "minecraft:amethyst_cluster"; }, growth: () => { w.blocks["0,67,-4"] = "minecraft:oak_leaves"; },
  void: () => { w.blocks["1,64,1"] = "minecraft:crying_obsidian"; }, stars: () => { hour = 18000; }, heat: () => { w.blocks["0,64,2"] = "minecraft:campfire"; }, cold: () => { w.blocks["0,64,2"] = "minecraft:snow_layer"; },
  sky: () => { p.location = { x: 0, y: 140, z: 0 }; }, storm: () => { world.__emit("weatherChange", { newWeather: "Rain", dimension: "overworld" }); },
};
for (const [id, t] of charged) {
  const empty = () => { p.inv[0].dp["mcrpg:charge"] = JSON.stringify({ c: 0, t: Date.now() }); p.inv[0].damage = 980; };
  scene(); give(id); empty(); await run(20); await pass(t.refill * 4 - 6); const early = left(id); await pass(8);
  ok(early === 0 && left(id) === 1 && bar() > 0.1, `${t.name}: one charge back after ${t.refill * 4} s anywhere`);
  await pass(t.refill * 4 * t.charges); ok(left(id) === t.charges && bar() === 1 && !("mcrpg:charge" in p.inv[0].dp) && says(new RegExp(`${t.name} is full again`)), `${t.name}: full again, and it stops there`);
  if (t.mana === "life") {
    scene(); give(id); empty(); for (let k = 0; k < 6; k++) addMob(`m${k}`, k < 4 ? 3 : k === 4 ? 12 : 30, 0, { max: 1 });
    await run(20); for (const k of [0, 1, 2, 3, 5]) w.entities.find((e) => e.name === `m${k}`).applyDamage(5, { cause: "fire" }); await run(40); const four = left(id);
    w.entities.find((e) => e.name === "m4").applyDamage(5, { cause: "fire" }); await run(40); ok(four === 0 && left(id) === 1, "Blood Chalice: 5 mobs dying within 16 blocks are one charge, one farther away doesn't count"); continue;
  }
  // only the running seconds count at a source, so these go by tick by tick
  scene(); give(id); empty(); SOURCE[t.mana](); const s0 = system.currentTick; let took = 0; while (left(id) < 1 && took < 4000) { await run(20); took = system.currentTick - s0; }
  ok(Math.abs(took / 20 - t.refill) <= 7, `${t.name}: ${CH.SOURCES[t.mana].text}, back in ${took / 20} s (${t.refill} on paper)`);
}
scene(); give("mcrpg:raven_feather"); p.inv[0].dp["mcrpg:charge"] = JSON.stringify({ c: 0, t: Date.now() }); p.location = { x: 0, y: 140, z: 0 }; w.roof = 150; await run(20 * 30); ok(left("mcrpg:raven_feather") === 0, "Raven Feather: high up but under a roof isn't the sky");
scene(); give("mcrpg:saints_knucklebone"); p.inv[0].dp["mcrpg:charge"] = JSON.stringify({ c: 0, t: Date.now() }); hour = 6000; await run(20 * 125); ok(left("mcrpg:saints_knucklebone") === 0, "Saint's Knucklebone: by day there are no stars");
// ---- saved: rejoin, chest, clock set back
scene(); give("mcrpg:tide_pearl"); await run(25); use(); await run(30); forget("me"); await run(30); ok(left("mcrpg:tide_pearl") === 1 && bar() === 0.5, "leave and come back: still 1 of 2");
{ const it = p.inv[0].clone(); p.inv[0] = undefined; skew += 170e3; await run(30); p.inv[4] = it; await run(30); ok(left("mcrpg:tide_pearl") === 2 && Math.abs(bar(4) - 1) < 1e-9, "it fills in a chest too, and the bar catches up when you take it out"); }
scene(); give("mcrpg:tide_pearl"); await run(25); use(); await run(30); skew -= 9e6; await run(40); p.isInWater = true; await run(20 * 55); ok(left("mcrpg:tide_pearl") === 2, "the device's clock set back: it still fills"); p.isInWater = false;
// ---- copies share, holding the button is one use, creative is free
scene(); give("mcrpg:ember_lantern", 0); give("mcrpg:ember_lantern", 1); await run(25); use(0); await run(30); ok(left("mcrpg:ember_lantern") === 1 && bar(0) === 0.5 && bar(1) === 0.5, "two of a kind share their charges");
scene(); give("mcrpg:ember_lantern"); await run(25); for (let k = 0; k < 12; k++) { use(); await run(4); } ok(left("mcrpg:ember_lantern") === 1, "holding the button down is one use");
scene(); give("mcrpg:ember_lantern"); p.getGameMode = () => "Creative"; await run(25); use(); await run(20); ok(left("mcrpg:ember_lantern") === 2 && p.fx.night_vision, "creative: free");
// ---- nothing to do = nothing taken
for (const [id, re] of [["mcrpg:magpie_hook"], ["mcrpg:echo_bell", /No hostile mobs/], ["mcrpg:vine_hook"], ["mcrpg:storm_jar"]]) { scene(); give(id); p.look = { x: 0, y: 1, z: 0 }; await run(25); use(); await run(20); ok(left(id) === TRINKETS[id].charges && (re ? says(re) : !p.msgs.length && st(p).refused?.no > 0), `${TRINKETS[id].name}: nothing there, so no charge is taken`); }
scene(); give("mcrpg:tide_pearl"); await run(25); use(); await run(40); use(); await run(20); ok(left("mcrpg:tide_pearl") === 1 && st(p).refused?.no > 0, "Tide Pearl: a second press while it works takes nothing");
// ---- the Echo Bell's marks: only hostile mobs, not your party's, 8 seconds, in front of a wall
scene(); addMob("cow", 3, 3, { type: "minecraft:cow", families: ["cow"] }); { const q = addPlayer("a", 5, 0); w.players = [p, q]; } give("mcrpg:echo_bell"); await run(25); use(); await run(20); ok(!marks.length && says(/No hostile/), "Echo Bell: cows and players get no mark");
scene(); addMob("z", 0, 12); addMob("far", 0, -26); give("mcrpg:echo_bell"); await run(25); use(); await run(20); const m0 = marks.find((m) => m.z > 11 && m.y > 65); await run(200); const last = marks[marks.length - 1].at - marks[0].at;
ok(m0 && marks.every((m) => m.z > 0), "Echo Bell: the mark is over its head, and one 26 blocks away has none"); ok(last >= 150 && last <= 160, `Echo Bell: it lasts 8 seconds (${last / 20})`);
scene(); w.wall = 6; addMob("z", 0, 12); give("mcrpg:echo_bell"); await run(25); use(); await run(20); ok(marks.length && marks.every((m) => m.z < 6 && m.z > 5), "Echo Bell: a mob behind a wall is marked on your side of the wall");
// ---- the Vine Hook: stops at the wall, crouching lets go, no fall damage at the end
scene(); w.wall = 12; give("mcrpg:vine_hook"); await run(25); use(); await run(70); ok(p.location.z > 9 && p.location.z < 12, `Vine Hook: you end up at the wall (${p.location.z.toFixed(1)} of 12)`);
scene(); w.wall = 18; give("mcrpg:vine_hook"); await run(25); use(); await run(4); p.isSneaking = true; await run(60); ok(p.location.z < 12, `Vine Hook: crouching lets go (${p.location.z.toFixed(1)} of 18)`);
scene(); w.wall = 12; give("mcrpg:vine_hook"); p.isOnGround = false; await run(25); use(); await run(70); ok(p.fx.slow_falling, "Vine Hook: in the air at the end, you fall slowly");
// a tower 6 high, with the game's own gravity and air drag: even speed on the way, then you stand on it
{ scene(); const top = 70, solid = (x, y, z) => y < (z >= 8 ? top : 64); w.ground = (x, z) => (z >= 8 ? top : 64); give("mcrpg:vine_hook"); p.look = { x: 0, y: 0.5, z: 0.866 };
  w.dim.getBlockFromRay = () => ({ block: { location: { x: 0, y: 69, z: 8 } }, face: "North", faceLocation: { x: 0.5, y: 0.6, z: 0 } });
  await run(25); const v = { y: 0, z: 0 }, path = []; let pushes = 0; p.applyKnockback = (h, up) => { v.z = h.z; v.y = up; pushes++; }; p.location = { x: 0.5, y: 64, z: 0 }; p.vel = undefined; use();
  for (let k = 0; k < 60; k++) { await run(1); const l = p.location; let y = l.y + v.y, z = l.z + v.z; if (solid(0, y, l.z + 0.29)) { y = v.y < 0 ? Math.ceil(y) : l.y; v.y = 0; p.isOnGround = true; } else p.isOnGround = false; if (solid(0, y, z + 0.3)) z = l.z; path.push(Math.hypot(y - l.y, z - l.z)); p.location = { ...l, y, z }; v.y = (v.y - 0.08) * 0.98; v.z *= p.isOnGround ? 0.546 : 0.91; }
  const way = path.slice(5, 12); ok(p.location.y === top && p.location.z > 7.9 && p.isOnGround, `Vine Hook: aimed at the top block of a tower, you stand on it (${p.location.y}, ${p.location.z.toFixed(1)})`);
  ok(Math.max(...way) - Math.min(...way) < 0.08, `Vine Hook: even speed on the way (${way.map((n) => n.toFixed(2)).join(" ")})`); ok(pushes >= 12 && pushes < 40, `and it lets go by itself (${pushes} pushes)`); }
// ---- the Ender Anchor: marking is free, 5 minutes, a rejoin keeps the spot, another dimension works
scene(); give("mcrpg:ender_anchor"); await run(25); use(); await run(20); ok(left("mcrpg:ender_anchor") === 4 && says(/Spot marked/), "Ender Anchor: marking takes no charge");
forget("me"); p.location = { x: 80, y: 70, z: 9 }; await run(20); use(); await run(20); ok(p.location.x === 0 && left("mcrpg:ender_anchor") === 3, "Ender Anchor: back at the spot after a rejoin, one charge for the trip");
use(); await run(20); skew += 301e3; p.location = { x: 50, y: 64, z: 0 }; await run(20); use(); await run(20); ok(p.location.x === 50 && left("mcrpg:ender_anchor") >= 3, "Ender Anchor: after 5 minutes the spot is gone, and it marks a new one");
{ const nether = { ...w.dim, id: "minecraft:nether" }; w.dims["minecraft:nether"] = nether; let to; p.teleport = (l, o) => { to = o.dimension.id; p.location = { ...l }; }; p.dimension = nether; use(); await run(20); ok(to === "overworld", "Ender Anchor: from the Nether back to the Overworld"); }
// ---- Saint's Knucklebone
const hit = (n) => p.applyDamage(n, { cause: "entityAttack" });
scene(); give("mcrpg:saints_knucklebone", 7); p.selectedSlotIndex = 0; await run(25); hit(13); await run(5); ok(!p.fx.absorption && left("mcrpg:saints_knucklebone") === 3, "Saint's Knucklebone: at 3.5 hearts nothing yet");
await run(15); hit(2); await run(5); ok(p.fx.absorption?.amplifier === 1 && p.fx.absorption.duration === 200 && left("mcrpg:saints_knucklebone") === 2, "below 3 hearts: 4 extra hearts for 10 s, from anywhere in your bag, one charge");
await run(15); hit(1); await run(5); ok(left("mcrpg:saints_knucklebone") === 2, "another hit while you're still low takes no second charge");
p.hp = 20; await run(30); hit(16); await run(5); ok(left("mcrpg:saints_knucklebone") === 1, "healed up and low again: it guards you again");
p.selectedSlotIndex = 7; p.msgs.length = 0; use(); await run(10); ok(!p.msgs.length && left("mcrpg:saints_knucklebone") === 1, "right-click only shows its charges as motes, with no text");
scene(); give("mcrpg:saints_knucklebone"); await run(25); hit(25); await run(5); ok(left("mcrpg:saints_knucklebone") === 3, "a hit that kills you takes no charge");
// ---- your party
for (const id of ["mcrpg:frostheart", "mcrpg:storm_jar"]) for (const party of [true, false]) { scene(); if (party) p.dp["mcrpg:party"] = true; const q = addPlayer("a", 0, 3); w.players = [p, q]; give(id); await run(25); use(); await run(40); ok(party ? q.hp === 20 : q.hp < 20, `${TRINKETS[id].name}: ${party ? "your party isn't hurt" : "a rival is"}`); }
// ---- found in chests, never crafted (John, Dec 29): every table rolled 20000 times
{
  const bp = `${process.env.RB_ITEMS}/..`, recipe = (id) => existsSync(`${bp}/recipes/${id.split(":")[1]}.json`), seen = {};
  const roll = (q) => { let n = Math.random() * q.entries.reduce((a, e) => a + (e.weight ?? 1), 0); return q.entries.find((e) => (n -= e.weight ?? 1) < 0)?.name; };
  const files = readdirSync(`${bp}/loot_tables/chests`, { recursive: true }).filter((f) => f.endsWith(".json"));
  for (const f of files) {
    const d = JSON.parse(readFileSync(`${bp}/loot_tables/chests/${f}`, "utf8")), pools = d.pools.filter((q) => q.entries.some((e) => TRINKETS[e.name]));
    if (!pools.length) continue;
    let got = 0; const N = 20000; for (let k = 0; k < N; k++) if (pools.some((q) => TRINKETS[roll(q)])) got++;
    const id = pools[0].entries.find((e) => TRINKETS[e.name]).name; (seen[id] ??= []).push(`${f.replace(".json", "")} ${(100 * got / N).toFixed(0)}%`);
    const want = pools[0].entries[0].weight; if (pools.length !== 1 || Math.abs(100 * got / N - want) > 1.5 || want < 10 || want > 34) ok(false, `${f}: ${100 * got / N}% of the chests, ${want} in the file`);
  }
  const keep = Object.keys(TRINKETS).filter((id) => !TRINKETS[id].one);
  for (const id of keep) console.log("    ", id.slice(6), "-", (seen[id] ?? []).join(", "));
  ok(keep.length === 13 && keep.every((id) => seen[id]) && !keep.some(recipe), "all 13 you keep are in a chest somewhere, and none has a recipe");
  ok(recipe("mcrpg:jack_bomb") && recipe("mcrpg:plague_vial") && !seen["mcrpg:jack_bomb"], "Jack Bomb and Plague Vial are crafted");
}
const PROBS = [...problems()].filter((x) => !/loot|crystal/i.test(x));
ok(!PROBS.length, `nothing Minecraft would refuse ${PROBS.slice(0, 4).join(" | ")}`);
console.log(fails ? `${fails} FAILED` : "all passed"); process.exit(fails ? 1 : 0);
