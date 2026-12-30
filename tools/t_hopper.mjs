// The second audit's fixes: no pictures over a hopper in the Kitchen Counter and the Scribing Desk (a furnace would take a picture for the real thing),
// and in adventure mode nobody picks or grows crops by hand. Run: sh run_node.sh t_hopper.mjs
import { ItemStack, system, world as W } from "@minecraft/server";
import { player, world } from "./sim.mjs";
const subs = [], real = W.beforeEvents; W.beforeEvents = new Proxy({}, { get: (_, n) => (n === "playerInteractWithBlock" ? { subscribe: (fn) => { subs.push(fn); return fn; } } : real[n]) });
await import("./s/main.js");
const CO = await import("./s/food/counter.js"), DK = await import("./s/skills/scribing_desk.js"), G = await import("./s/skills/gather.js"), { Crop } = await import("./s/food/crops.js"), S = await import("./s/skills/side.js"), { st } = await import("./s/engine/state.js");
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? "ok  " : "FAIL", m); };
const p = player(world([])), props = { "mcrpg:side": JSON.stringify({ farming: { lvl: 30, xp: 0 }, cooking: { lvl: 30, xp: 0 }, scribing: { lvl: 30, xp: 0 } }) }, dim = p.dimension, inv = Array(36).fill(undefined);
let mode = "Survival", under = "minecraft:stone", carts = []; const held = new ItemStack("minecraft:bone_meal", 5);
const holder = (a) => ({ size: a.length, getItem: (i) => a[i]?.clone(), setItem: (i, s) => { a[i] = s?.clone(); }, addItem: (s) => { a[a.findIndex((x) => !x)] = s.clone(); }, get emptySlotsCount() { return a.filter((x) => !x).length; } });
Object.assign(p, { id: "p", typeId: "minecraft:player", isValid: true, isSneaking: false, location: { x: 1, y: 64, z: 1 }, getDynamicProperty: (k) => props[k], setDynamicProperty: (k, v) => { props[k] = v; }, getGameMode: () => mode, playSound() {}, sendMessage() {}, getRotation: () => ({ x: 0, y: 0 }) });
p.getComponent = (n) => (n === "minecraft:inventory" ? { container: holder(inv) } : n === "minecraft:equippable" ? { getEquipment: () => held, setEquipment: () => true } : undefined);
Object.assign(dim, { id: "minecraft:overworld", playSound() {}, spawnParticle() {}, spawnItem() {}, getBlock: () => ({ typeId: under }), getEntities: ({ type } = {}) => (type === "minecraft:hopper_minecart" ? carts : []) }); globalThis.__players = [p];

for (const [name, typeId, size, tick, food] of [["Kitchen Counter", CO.KITCHEN_COUNTER, CO.SLOTS, CO.tickCounter, "minecraft:bread"], ["Scribing Desk", DK.SCRIBING_DESK, DK.SLOTS, DK.tickDesk, "mcrpg:parchment"]]) {
  const box = Array(size).fill(undefined), c = holder(box), block = { typeId, dimension: dim, location: { x: 0, y: 64, z: 0 }, getComponent: (n) => (n === "minecraft:inventory" ? { container: c } : undefined) };
  const look = (n) => { for (let i = 0; i < n; i++) { system.currentTick += 2; tick(block); } }, pictures = () => box.filter((x) => CO.isGhost(x)).length;
  const press = (item) => { const ev = { block, player: p, isFirstEvent: true, itemStack: item, cancel: false }; for (const fn of subs) fn(ev); system.tick(); return !ev.cancel; };
  under = "minecraft:stone"; carts = []; box[0] = new ItemStack(food, 7); ok(press() && (look(2), pictures() > 20), `${name}: it opens, and its pictures are there (${pictures()})`);
  let got = 0; under = "minecraft:hopper"; for (let i = 0; i < 300; i++) { look(1); if (i > 1) got += pictures(); }
  ok(!got && box[0]?.typeId === food && box[0].amount === 7, `${name}: a hopper under it finds no picture in 30 seconds, and your ${food.replace(/.*:/, "")} stays`);
  delete st(p).refused; ok(!press() && st(p).refused?.at > 0, `${name}: over a hopper it doesn't open, and a puff says why`); p.isSneaking = true; ok(press(new ItemStack("minecraft:hopper")), `${name}: crouching with something in your hand is still yours to use`); p.isSneaking = false;
  under = "minecraft:stone"; carts = [{}]; look(2); ok(!pictures() && !press(), `${name}: the same for a hopper minecart`); carts = []; look(3); ok(pictures() > 20 && press(), `${name}: hopper gone, pictures back`);
}
const crop = () => { const b = { typeId: "minecraft:wheat", age: 7, location: { x: 0, y: 64, z: 0 }, dimension: dim }; b.permutation = { getState: () => b.age, withState: (k, v) => ({ v }) }; b.setPermutation = (q) => { b.age = q.v; }; return b; };
const young = () => { const b = { grown: false, permutation: { getState: () => 1, withState: () => 2 }, setPermutation() { b.grown = true; }, center: () => ({ x: 0, y: 0, z: 0 }) }; return b; };
S.forgetSide("p"); held.typeId = "minecraft:bone_meal";
for (const [m, may] of [["Survival", true], ["Creative", true], ["Adventure", false], ["Spectator", false]]) { mode = m; const y = young(); Crop.onPlayerInteract({ block: y, dimension: dim, player: p }); ok(G.onUseCrop(p, crop()) === may, `${m}: a right-click ${may ? "picks" : "leaves"} a ripe plant`); if (m !== "Survival") ok(y.grown === may, `${m}: bone meal ${may ? "works" : "does nothing"} on our crops`); }
console.log(bad ? `${bad} FAILED` : "all good"); process.exit(bad ? 1 : 0);
