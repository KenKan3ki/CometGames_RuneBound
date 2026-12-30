// The food: the Butcher Table (every animal chopped to the end, spills when broken), what dead animals drop, how crops grow. sh run_node.sh t_food.mjs
import { readFileSync } from "fs";
import { ItemStack, system } from "@minecraft/server";
import { fullPlayer, world } from "./sim.mjs";
import { ANIMALS, leftOn, onTable, withAnimal } from "./s/food/animals.js";
import { useButcherTable } from "./s/food/butcher.js";
import { meatOf } from "./s/food/carcass.js";
import { CROPS, Crop, RIPE, seedsIn } from "./s/food/crops.js";
import { onFood } from "./s/food/signals.js";
let bad = 0; const ok = (what, x) => { if (!x) { bad++; console.log("FAIL", what); } };
const perm = (id, s = {}) => ({ type: { id }, s, getState(k) { return this.s[k]; }, withState(k, v) { if (typeof v === "number" && (v < 0 || v > 15)) throw new Error(`state ${k}=${v}`); return perm(id, { ...this.s, [k]: v }); } });
const items = process.env.RB_ITEMS, has = (id) => id.startsWith("minecraft:") || (() => { try { return !!JSON.parse(readFileSync(`${items}/${id.slice(6)}.json`)); } catch { return false; } })();

const dim = world([]), drops = []; dim.spawnItem = (st) => { drops.push([st.typeId, st.amount]); return { clearVelocity() {}, applyImpulse() {} }; };
const p = fullPlayer(dim); let held, mode = "Survival"; const worn = { damage: 0, maxDurability: 250 }; let looting = 0;
const cleaver = () => { const c = new ItemStack("mcrpg:cleaver"); c.getComponent = (n) => n === "minecraft:durability" ? worn : { getEnchantment: (e) => e === "looting" && looting ? { level: looting } : undefined }; return c; };
const inv = { size: 36, getItem: () => held, setItem: (_, s) => { held = s; } };
p.selectedSlotIndex = 0; p.typeId = "minecraft:player"; p.getGameMode = () => mode; p.isValid = true; p.sendMessage = () => {}; p.onScreenDisplay = { setActionBar() {}, setTitle() {}, updateSubtitle() {} };
p.getComponent = (n) => /equippable/.test(n) ? { getEquipment: () => held, setEquipment: (_, s) => { held = s; } } : /inventory/.test(n) ? { container: inv } : undefined;
const block = { typeId: "mcrpg:butcher_table", dimension: dim, location: { x: 0, y: 64, z: 0 }, permutation: perm("mcrpg:butcher_table", { "mcrpg:animal": 0, "mcrpg:animal_more": false, "mcrpg:chops": 0 }), setPermutation(q) { this.permutation = q; } };
const click = () => { system.currentTick += 10; useButcherTable(p, block); };
for (const a of ANIMALS) {
  ok(`${a.id} item`, has(a.item)); for (const [id] of a.chops.flat()) ok(`${a.id}: ${id} exists`, has(id)); ok(`${a.id} chops`, a.chops.length >= 1 && a.chops.length <= 4);
  held = new ItemStack(a.item, 2); click(); ok(`${a.id} is on the table`, onTable(block.permutation).animal === a); ok(`${a.id} used one`, held.amount === 1);
  click(); ok(`${a.id}: a second one doesn't go on`, held.amount === 1);
  drops.length = 0; held = cleaver();
  for (let i = 0; i < a.chops.length; i++) { ok(`${a.id} left ${i}`, JSON.stringify(leftOn(block.permutation)) === JSON.stringify(i ? a.chops.slice(i).flat() : [[a.item, 1]])); click(); }
  ok(`${a.id} pieces`, JSON.stringify(drops) === JSON.stringify(a.chops.flat())); ok(`${a.id} table empty`, !onTable(block.permutation).animal && !leftOn(block.permutation).length);
}
ok("the cleaver wears a point a chop", worn.damage === ANIMALS.reduce((n, a) => n + a.chops.length, 0));
held = new ItemStack(ANIMALS[0].item, 1); system.currentTick += 10; useButcherTable(p, block); held = cleaver(); drops.length = 0; useButcherTable(p, block); ok("too fast: nothing", !drops.length);
looting = 3; let most = 0, said = 0; onFood("chop", (_, { last }) => { said += 1; return 0; }); click(); click(); click();
for (let i = 0; i < 60; i++) { block.permutation = withAnimal(block.permutation, ANIMALS[0], 3); drops.length = 0; click(); most = Math.max(most, drops.slice(2).reduce((n, d) => n + d[1], 0)); } ok(`Looting III gives up to 3 more (${most})`, most === 3); ok("side skills hear every chop", said === 63);
worn.damage = 249; block.permutation = withAnimal(block.permutation, ANIMALS[1]); click(); ok("the cleaver breaks at the end", held === undefined);
for (let n = 1; n <= 31; n++) { const q = perm("x").withState("mcrpg:animal", n % 16).withState("mcrpg:animal_more", n >= 16); ok("numbers", (q.getState("mcrpg:animal_more") ? 16 : 0) + q.getState("mcrpg:animal") === n); }

const cow = ANIMALS[0], goat = ANIMALS[3], m = (a, o) => meatOf(a, { baby: false, burning: false, hunted: false, ...o });
ok("hunted: carcass", m(cow, { hunted: true })[0] === "mcrpg:cow_carcass"); ok("burning: cooked", m(cow, { hunted: true, burning: true })[0] === "minecraft:cooked_beef"); ok("fell: raw", m(cow, {})[0] === "minecraft:beef"); ok("baby: nothing", m(cow, { baby: true, hunted: true }) === undefined); ok("goat", m(goat, { hunted: true })[0] === "mcrpg:goat_carcass");

const by = (id) => ANIMALS.find((x) => x.id === id);
ok("22 animals, the old ones in place", ANIMALS.length === 22 && ANIMALS.slice(0, 9).map((x) => x.id).join() === "cow,pig,sheep,goat,chicken,rabbit,cod,salmon,tropical_fish");
ok("no mob twice", new Set(ANIMALS.flatMap((x) => x.mobs)).size === ANIMALS.flatMap((x) => x.mobs).length); ok("no item twice", new Set(ANIMALS.map((x) => x.item)).size === 22);
for (const x of ANIMALS.filter((y) => y.mobs.length)) { ok(`${x.id} meat`, has(x.meat[0]) && has(x.meat[1])); ok(`${x.id} hunted`, m(x, { hunted: true })[0] === x.item); }
ok("glow squid, trader llama", by("squid").mobs.length === 2 && by("llama").mobs.length === 2); ok("strider lives in lava", by("strider").fireproof === true);
const CUTS34 = "horse_sirloin horse_flank camel_hump camel_brisket llama_neck llama_shoulder hoglin_ribs hoglin_cheek bear_paw bear_loin turtle_neck turtle_tail sniffer_rib_steak sniffer_tongue armadillo_leg strider_fillet squid_tube dunelatch_body beef_shank pork_ribs lamb_shank goat_shoulder chicken_wing rabbit_saddle salmon_steak".split(" ");
{ const given = new Set(ANIMALS.flatMap((x) => x.chops.flat().map(([id]) => id))); ok("25 cuts", CUTS34.length === 25); for (const c of CUTS34) ok(`an animal gives ${c}`, has(`mcrpg:${c}`) && given.has(`mcrpg:${c}`)); }
const ripeTime = (crop, wet) => { let total = 0; const N = 400; for (let r = 0; r < N; r++) { const b = { typeId: `mcrpg:${crop}_crop`, permutation: perm("c", { "mcrpg:growth": 0 }), setPermutation(q) { this.permutation = q; }, getLightLevel: () => 15, below: () => ({ permutation: perm("f", { moisturized_amount: wet ? 7 : 0 }) }) }; let t = 0; while (b.permutation.getState("mcrpg:growth") < RIPE && t < 400) { t++; Crop.onRandomTick({ block: b }); } total += t; } return total / N * 68.27 / 60; };
const wet = ripeTime("tomato", true), dry = ripeTime("tomato", false); console.log(`tomato: ${wet.toFixed(1)} min wet, ${dry.toFixed(1)} dry`); ok("wet about 10", wet > 8.5 && wet < 12); ok("dry about 24", dry > 21 && dry < 27); ok("rice doesn't grow on dry farmland", ripeTime("rice", false) > 400);
for (const [c, d] of Object.entries(CROPS)) { ok(`${c} items`, has(`mcrpg:${c}`) && has(d.seeds)); for (const b of d.biomes) ok(`${c} in ${b}`, seedsIn(`minecraft:${b}`).includes(d.seeds)); } ok("no seeds in the desert", !seedsIn("minecraft:desert").length);
{ held = new ItemStack("minecraft:bone_meal", 3); const b = { permutation: perm("c", { "mcrpg:growth": 1 }), setPermutation(q) { this.permutation = q; }, center: () => ({ x: 0, y: 0, z: 0 }) }; Crop.onPlayerInteract({ block: b, dimension: dim, player: p }); ok("bone meal", b.permutation.getState("mcrpg:growth") > 1 && held.amount === 2); held = new ItemStack("minecraft:stick"); }
console.log(bad ? `${bad} FAILED` : "food: all good"); process.exit(bad ? 1 : 0);
