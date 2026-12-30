// 0.31.0: what the Kitchen Counter's slots hold in a few moments, for food/kitchen_show.py. sh run_node.sh rec_counter.mjs out.json
import { ItemStack, system } from "@minecraft/server";
import { writeFileSync } from "fs";
import { player, world } from "./sim.mjs";
await import("./s/main.js");
const S = await import("./s/skills/side.js"), CO = await import("./s/food/counter.js"), KI = await import("./s/food/kitchen.js");
const p = player(world([])), props = {}, inv = Array(36).fill(undefined), box = Array(CO.SLOTS).fill(undefined);
p.typeId = "minecraft:player"; p.isValid = true; p.location = { x: 1, y: 64, z: 1 }; p.dimension.id = "overworld"; p.getDynamicProperty = (k) => props[k]; p.setDynamicProperty = (k, v) => { props[k] = v; }; p.getGameMode = () => "Survival"; p.sendMessage = () => {}; p.dimension.playSound = () => {}; p.dimension.spawnParticle = () => {};
p.getComponent = (n) => (n === "minecraft:inventory" ? { container: { size: 36, getItem: (i) => inv[i]?.clone(), setItem: (i, s) => { inv[i] = s?.clone(); }, addItem: () => {} } } : undefined);
globalThis.__players = [p]; const V = (id) => (id.includes(":") ? id : `minecraft:${id}`), out = [];
const block = { typeId: CO.KITCHEN_COUNTER, dimension: p.dimension, location: { x: 0, y: 64, z: 0 }, getComponent: () => ({ container: { size: CO.SLOTS, getItem: (i) => box[i]?.clone(), setItem: (i, s) => { box[i] = s?.clone(); } } }) };
const FULL = [["mcrpg:wooden_dagger", 1], ["bread", 6], ["mcrpg:lettuce", 5], ["mcrpg:tomato", 6], ["carrot", 4], ["potato", 9], ["bowl", 5], undefined, undefined, ["mcrpg:bacon", 3], ["mcrpg:cheese", 3], ["mcrpg:onion", 2], ["mcrpg:corn", 4], ["mcrpg:rice", 3], ["egg", 5], ["wheat", 8], ["sugar", 3], ["mcrpg:grilled_ribs", 2]];
const bag = p.getComponent("minecraft:inventory").container; bag.addItem = (x) => { const i = inv.findIndex((y) => !y); inv[i] = x.clone(); };
function scene(title, dish, presses, looks, turns = [], more = {}) {
  props["mcrpg:side"] = JSON.stringify({ cooking: { lvl: 12, xp: 0 } }); S.forgetSide(p.id); inv.fill(undefined); box.fill(undefined); CO.__test.counters.clear(); CO.__test.using.set(p.id, block); FULL.forEach((b, i) => { if (b) inv[i] = new ItemStack(V(b[0]), b[1]); });
  CO.tickCounter(block); for (const t of turns) CO.turn(p, t); for (let i = 0; i < presses; i++) CO.pick(p, KI.dishOf(`mcrpg:${dish}`));
  for (let i = 0; i < looks; i++) { system.currentTick += 4; CO.tickCounter(block); }
  out.push({ ...more, title, dish: `mcrpg:${dish}`, bag: inv.map((s) => s && [s.typeId, s.amount]), slots: box.map((s) => s && { id: s.typeId, n: s.amount, name: s.nameTag ?? "" }) });
}
scene("Press a meal in the book: it is ready to take right away", "beef_stew", 1, 2);
scene("The toggle: every meal you have an ingredient for", "beef_taco", 1, 2, ["{off}"]);
scene("Nothing in it: nothing on it", "nothing", 0, 2, ["Next page"]);
scene("A meal above your Cooking level", "hunters_feast", 1, 2, ["Plates"], { bagtab: true });
writeFileSync(process.argv[2], JSON.stringify(out)); process.exit(0);
