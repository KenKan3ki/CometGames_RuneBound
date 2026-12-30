// 0.59.0: plants don't stop you or what you throw; walls, water and lava still do (John: "The blink scroll cant to through grass"). sh run_node.sh t_plants.mjs
import { world as W } from "@minecraft/server";
import { mob, player, run, world } from "./sim.mjs";
await import("./s/main.js");
const { makeCtx } = await import("./s/engine/api.js"), { get } = await import("./s/engine/registry.js"), { open, roomIn } = await import("./s/engine/models.js"), { spotNear } = await import("./s/engine/summons.js");
let bad = 0; const ok = (c, m) => { console.log(c ? "ok  " : "FAIL", m); if (!c) bad++; };
const blk = (id, extra = {}) => ({ typeId: `minecraft:${id}`, isAir: id === "air", isLiquid: /^(flowing_)?(water|lava)$/.test(id), permutation: { getState: () => undefined }, ...extra });
/** A flat field (ground at y 64) with `fill(x, y, z)` in it; the player at 0 64 0 looks along +z. */
function field(fill, mobs = []) {
  const dim = Object.assign(world(mobs), { id: "minecraft:overworld" }), at = [];
  dim.getBlock = (l) => { const x = Math.floor(l.x), y = Math.floor(l.y), z = Math.floor(l.z); return { ...(y < 64 ? blk("grass_block") : fill(x, y, z) ?? blk("air")), location: { x, y, z } }; };
  const p = player(dim); p.typeId = "minecraft:player"; p.getRotation = () => ({ x: 0, y: 0 }); p.location = { x: 0.5, y: 64, z: 0.5 }; p.teleport = (l) => { at.push(l); p.location = { ...l }; };
  W.getAllPlayers = () => [p]; return { p, at, ctx: (tool, cls) => makeCtx(p, tool, { cls }) };
}
const cast = async (f, id, tool, cls, ticks = 1) => { get(id).tools[tool].cast(f.ctx(tool, cls)); await run(ticks); };   // not awaited: it ends when the ticks have run
const blink = async (fill) => { const f = field(fill); await cast(f, "blink", "wand", "mage"); return f.at.length ? +(f.at[0].z - 0.5).toFixed(1) : 0; };
const low = (id, x) => (_, y) => (y === 64 ? blk(id, x) : undefined);
ok(await blink(() => undefined) === 10, "Blink over an empty field: 10 blocks");
for (const id of ["short_grass", "fern", "poppy", "dead_bush", "wheat", "snow_layer", "torch", "white_carpet"]) ok(await blink(low(id)) === 10, `Blink through ${id}: 10 blocks`);
ok(await blink((x, y) => (y < 66 ? blk("tall_grass") : undefined)) === 10, "Blink through tall grass, two blocks high: 10 blocks");
ok(await blink((x, y, z) => (z === 6 && y < 67 ? blk("stone") : y === 64 ? blk("short_grass") : undefined)) === 5, "grass, then a wall 6 blocks away: stops in front of it");
ok(await blink((x, y, z) => (z === 6 && y === 65 ? blk("stone") : undefined)) === 5, "a wall at head height stops it too");
ok(await blink((x, y, z) => (z >= 1 ? blk("stone") : undefined)) === 0, "a wall right in front: it goes nowhere");
for (const id of ["water", "lava", "web", "chorus_flower", "oak_leaves"]) ok(await blink((x, y, z) => (z >= 4 && y === 64 ? blk(id) : undefined)) === 3, `${id} stops it, as before`);
ok(await blink((x, y, z) => (z >= 4 && y === 64 ? blk("seagrass") : undefined)) === 3 && await blink((x, y, z) => (z >= 4 && y === 64 ? blk("snow_layer", { permutation: { getState: () => 6 } }) : undefined)) === 3, "seagrass and deep snow stop it");
// from and over blocks lower than a full one. ground: what the field is made of (y 63), h: how high its top is; on: a layer on top of it (y 64)
const st = (o) => ({ permutation: { getState: (k) => o[k] } }), half = (h) => st({ "minecraft:vertical_half": h });
async function lowBlink(y, fill) { const f = field(fill), get = f.p.dimension.getBlock; f.p.dimension.getBlock = (l) => { const own = Math.floor(l.y) === 63 && fill(Math.floor(l.x), 63, Math.floor(l.z)); return own ? { ...own, location: l } : get(l); }; f.p.location.y = y; await cast(f, "blink", "wand", "mage"); const to = f.at[0]; return to ? { far: +(to.z - 0.5).toFixed(1), y: to.y, room: roomIn(f.p.dimension.getBlock(to)) } : { far: 0 }; }
for (const [id, y] of [["grass_path", 63.9375], ["dirt_path", 63.9375], ["farmland", 63.9375], ["soul_sand", 63.875], ["mud", 63.875], ["honey_block", 63.9375], ["chest", 63.875], ["oak_stairs", 63.5]]) {
  const to = await lowBlink(y, (x, yy) => (yy === 63 ? blk(id) : undefined)); ok(to.far === 10 && to.y === 64 && to.room, `Blink from ${id} over more of it: ${to.far} blocks, to y ${to.y}`);
}
for (const [what, y, b] of [["a field of slabs", 64.5, blk("oak_slab", half("bottom"))], ["deep snow", 64.625, blk("snow_layer", st({ height: 5 }))], ["snow to your knees", 64.5, blk("snow_layer", st({ height: 4 }))], ["thin snow", 64.125, blk("snow_layer", st({ height: 1 }))], ["carpet", 64.0625, blk("white_carpet")]]) {
  const to = await lowBlink(y, (x, yy) => (yy === 64 ? b : undefined)); ok(to.far === 10 && to.room, `Blink standing on ${what}: ${to.far} blocks, to y ${to.y}`);
}
{ const to = await lowBlink(64, (x, y, z) => (y === 64 && z >= 4 ? blk("oak_slab", half("bottom")) : undefined)); ok(to.far === 10 && to.y === 65, `from the ground up onto slabs: ${to.far} blocks, to y ${to.y}`); }
{ const to = await lowBlink(64, (x, y, z) => (y === 64 && z >= 4 ? blk("oak_slab", half("top")) : undefined)); ok(to.far === 3, `slabs in the upper half are a wall: ${to.far}`); }
{ const to = await lowBlink(63.9375, (x, y, z) => (y === 63 ? blk("grass_path") : z === 6 && y < 67 ? blk("stone") : undefined)); ok(to.far === 5, `on a path, a wall still stops it: ${to.far}`); }
{ const to = await lowBlink(64.5, (x, y, z) => (y === 64 ? blk("oak_slab", half("bottom")) : y === 66 && z === 6 ? blk("stone") : undefined)); ok(to.far === 5, `on slabs, a wall at head height still stops it: ${to.far}`); }
{ const to = await lowBlink(64.4, (x, y) => (y === 64 ? blk("water") : undefined)); ok(to.far === 0, "swimming at the surface: water still stops it"); }
// jumping away and the boulder, on a path
{ const f = field(() => undefined), get = f.p.dimension.getBlock; f.p.dimension.getBlock = (l) => (Math.floor(l.y) === 63 ? { ...blk("grass_path"), location: l } : get(l)); f.p.location.y = 63.9375;
  const to = f.ctx("dagger", "rogue").slipAway(8); ok(to && Math.abs(to.to.z + 7.5) < 0.6 && to.to.y === 64, `slipAway on a path: ${to?.to.z} at y ${to?.to.y}`); }
// jumping away (Phase Step, Escape Artist): over grass, standing on the ground, never in a wall
{ const f = field((x, y, z) => (y === 64 ? blk("short_grass") : undefined)), to = f.ctx("dagger", "rogue").slipAway(8); ok(to && Math.abs(to.to.z + 7.5) < 0.6 && to.to.y === 64, `slipAway over grass: ${to?.to.z} at y ${to?.to.y}`); }
{ const f = field((x, y, z) => (Math.abs(x) > 2 || z < -2 || z > 3 ? blk("stone") : undefined)), to = f.ctx("dagger", "rogue").slipAway(8); ok(!to || roomIn(f.p.dimension.getBlock(to.to)), "slipAway in a small room: not into the wall"); }
// what is thrown: past grass at chest height, not past a wall
for (const [id, tool, cls] of [["throwing_axe", "axe", "barbarian"], ["holy_hammer", "sceptre", "cleric"]]) for (const [what, id2, hit] of [["tall grass", "tall_grass", true], ["a wall", "stone", false]]) {
  const m = mob("far", 0.5, 64, 7.5), f = field((x, y, z) => (z === 4 && y < 67 ? blk(id2) : undefined), [m]); f.p.getHeadLocation = () => ({ x: 0.5, y: 65.6, z: 0.5 });
  await cast(f, id, tool, cls, 30); ok((m.hp < 20) === hit, `${id} ${hit ? "flies through" : "stops at"} ${what} (mob ${m.hp})`);
}
for (const [what, id2, hit] of [["grass", "short_grass", true], ["a wall", "stone", false]]) {
  const m = mob("far", 0.5, 64, 7.5), f = field((x, y, z) => (z === 4 && y < (hit ? 65 : 68) ? blk(id2) : undefined), [m]);
  const d = get("rockslide"), tool = Object.keys(d.tools)[0]; await cast(f, "rockslide", tool, d.cls, 70); ok((m.hp < 20) === hit, `Rockslide ${hit ? "rolls through" : "stops at"} ${what} (mob ${m.hp})`);
}
{ const m = mob("far", 0.5, 63.94, 7.5), f = field(() => undefined, [m]), at = f.p.dimension.getBlock, d = get("rockslide"); f.p.location.y = 63.9375; f.p.dimension.getBlock = (l) => (Math.floor(l.y) === 63 ? { ...blk("grass_path"), location: l } : at(l));
  await cast(f, "rockslide", Object.keys(d.tools)[0], d.cls, 70); ok(m.hp < 20, `Rockslide rolls along a path (mob ${m.hp})`); }
// a summon stands on the ground in tall grass, not on top of it or inside you
{ const f = field((x, y) => (y < 66 ? blk("tall_grass") : undefined)), s = spotNear(f.p); ok(s.y === 64 && s.z === 2.5, `spotNear in tall grass: ${s.x} ${s.y} ${s.z}`); }
ok(!open(blk("chorus_flower")) && !open(blk("grass_block")) && !open(blk("water")) && open({ typeId: "mcrpg:corn_crop" }), "the list: no chorus flower, grass block or water; our own crops are open");
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
