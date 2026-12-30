// 0.45.0: what the Arcane Table's slots hold in a few moments, for arcane/arcane_show.py. sh run_node.sh rec_table.mjs out.json   (the game around it is t_table.mjs's)
import { ItemStack, system } from "@minecraft/server";
import fs from "fs";
import { player as mockPlayer, world } from "./sim.mjs";
await import("./s/main.js");
const A = await import("./s/engine/arcane_table.js"), G = await import("./s/engine/gear.js"), C = await import("./s/engine/classes.js"), { get, typeIdOf, idOfType } = await import("./s/engine/registry.js"),
  { isGhost } = await import("./s/food/counter.js"), R = await import("./s/engine/runes.js"), { __test: CO } = await import("./s/food/counter.js"), { newItem } = await import("./s/engine/lore.js");
let bad = 0; const ok = (v, what) => { if (!v) { bad++; console.log("BAD ", what); } else if (process.env.V) console.log("ok  ", what); };
const { SLOT, SLOTS, T, SEALS } = A, tok = A.__test.tok, S = (id, n = 1) => { const s = newItem(typeIdOf(id), n); return s; };

// ---- the game around it
const dim = Object.assign(world([]), { id: "overworld" }), ground = []; let under = "minecraft:stone", carts = [];
dim.getBlock = () => ({ typeId: under }); dim.getEntities = ({ type } = {}) => (type === "minecraft:hopper_minecart" ? carts : []);
function person(id, cls = "mage") {
  const p = mockPlayer(dim), props = {}, inv = Array(36).fill(undefined), worn = {}; let turn = 0;
  Object.assign(p, { id, name: id, typeId: "minecraft:player", isValid: true, selectedSlotIndex: 0, location: { x: 1, y: 64, z: 1 }, dimension: dim, inv, worn, hp: 20, cursor: undefined, sendMessage() {}, playSound() {}, getGameMode: () => "Survival",
    getDynamicProperty: (k) => props[k], setDynamicProperty: (k, v) => { if (v === undefined) delete props[k]; else props[k] = v; }, getRotation: () => ({ x: 0, y: turn }), turn() { turn += 20; },
    onScreenDisplay: { setActionBar(t) { p.bar = t; }, setTitle() {}, updateSubtitle() {} } });
  const bag = { size: 36, get emptySlotsCount() { return inv.filter((x) => !x).length; }, getItem: (i) => inv[i]?.clone(), setItem: (i, s) => { inv[i] = s?.clone(); p.changed?.push(i); }, addItem: (s) => { const rest = fill(inv, s.clone(), (i) => p.changed?.push(i)); return rest; } };
  p.getComponent = (n) => (n === "minecraft:inventory" ? { container: bag } : n === "minecraft:equippable" ? { getEquipment: (s) => (s === "Mainhand" ? inv[p.selectedSlotIndex]?.clone() : worn[s]?.clone()), setEquipment: (s, x) => { if (s === "Mainhand") inv[p.selectedSlotIndex] = x?.clone(); else worn[s] = x?.clone(); return true; } } : n === "minecraft:health" ? { currentValue: p.hp, effectiveMax: 20 } : undefined);
  C.setClass(p, cls); return p;
}
dim.spawnItem = (s) => { if (!isGhost(s)) ground.push(s.clone()); };   // food/counter.js removes pictures on the ground
const like = (a, b) => a.typeId === b.typeId && a.nameTag === b.nameTag && a.getLore().join() === b.getLore().join() && a.maxAmount > 1;
/** The game's rule for a quick move: onto stacks of the same first, then the first empty slot. Returns what's left. */
function fill(to, s, changed = () => {}) {
  for (let i = 0; i < to.length && s.amount; i++) if (to[i] && like(to[i], s) && to[i].amount < to[i].maxAmount) { const n = Math.min(s.amount, to[i].maxAmount - to[i].amount); to[i].amount += n; s.amount -= n; changed(i); }
  for (let i = 0; i < to.length && s.amount; i++) if (!to[i]) { to[i] = s.clone(); s.amount = 0; changed(i); }
  return s.amount ? s : undefined;
}
let box, block, placed = 0;
function table(n = SLOTS) {
  box = Array(n).fill(undefined); const b = box;
  const c = { size: n, get emptySlotsCount() { return n - b.filter(Boolean).length; }, getItem: (i) => b[i]?.clone(), setItem: (i, s) => { if (i >= n) throw new Error("no such slot"); b[i] = s?.clone(); } };
  return block = { typeId: "mcrpg:arcane_table", location: { x: 5 * placed++, y: 64, z: 0 }, dimension: dim, getComponent: () => (n ? { container: c } : undefined), box: b };
}
/** Tell the script about each slot of the bag that changed, like playerInventoryItemChange. */
function events(p) { for (let k = 0; p.changed?.length && k < 200; k++) { const i = p.changed.shift(); if (p.inv[i]) { const ev = { player: p, itemStack: p.inv[i].clone(), slot: i }; CO.pressed(ev); A.onBag(ev); } } p.changed = []; }
const tick = (p, n = 1) => { for (let i = 0; i < n; i++) { system.currentTick += 2; A.tickTables(); } if (p) events(p); };
/** Quick move out of the table (a press on a picture does just this) or out of the bag. */
const quick = (p, i, late = false) => { const it = box[i]; if (!it) return; p.changed = []; const left = fill(p.inv, it.clone(), (k) => p.changed.push(k)); box[i] = left; if (late) tick(); events(p); tick(p); };
const quickIn = (p, i) => { const it = p.inv[i]; if (!it) return; p.changed = []; p.inv[i] = fill(box, it.clone()); tick(p); };
/** A click with the cursor: pick up, put down or swap. */
const click = (p, a, i) => { p.changed = []; const it = a[i], cur = p.cursor; if (it && cur && like(it, cur)) { it.amount += cur.amount; p.cursor = undefined; } else { a[i] = cur; p.cursor = it; } if (a === p.inv) p.changed.push(i); events(p); tick(p); };
const drop = (p) => { if (p.cursor && !isGhost(p.cursor)) ground.push(p.cursor); p.cursor = undefined; tick(p); };
const close = (p) => { if (p.cursor) { p.changed = []; const left = fill(p.inv, p.cursor, (k) => p.changed.push(k)); if (left && !isGhost(left)) ground.push(left); p.cursor = undefined; events(p); } p.turn(); tick(p, 5); };
const use = (p, b = block, extra = {}) => { const ev = { block: b, player: p, isFirstEvent: true, itemStack: p.inv[p.selectedSlotIndex]?.clone(), ...extra }; A.onUse(ev); system.tick(); tick(p, 5); return !ev.cancel; };
const real = (s) => s && !isGhost(s);
/** Everything real there is, scrolls on gear too: { type: how many }. */
function count(...players) {
  const n = {}, add = (t, k = 1) => { n[t] = (n[t] ?? 0) + k; };
  const see = (s) => { if (!real(s)) return; add(s.typeId, s.amount); const part = G.partOf(s); if (!part) return; const d = G.readGear(s, part); for (const id of [...Object.values(d.binds).flat(), ...d.seals, ...d.orphans]) if (id) add(typeIdOf(id)); };
  for (const p of players) { p.inv.forEach(see); Object.values(p.worn).forEach(see); see(p.cursor); }
  box.forEach(see); ground.forEach(see); return JSON.stringify(Object.entries(n).sort());
}
const name = (i) => box[i]?.nameTag?.replace("§r§g§h§r", "").replace(/§./g, "") ?? "", says = (i, n) => !!box[i]?.nameTag?.includes(tok(n)), row = (r, n = 8) => box.slice(1 + 8 * r, 1 + 8 * r + n).map((s) => (s ? (isGhost(s) ? idOfType(s.typeId) ?? "-" : `REAL ${s.typeId}`) : "")).join();
const load = (s) => G.readGear(s, G.partOf(s)), at = (r, k) => (r === SEALS ? 33 + k : 1 + 8 * r + k), list = (s, r) => { const d = load(s); return (r === SEALS ? d.seals : Object.values(d.binds)[r]).map((x) => x ?? "").join(); };
const press = (p, what) => { const i = box.findIndex((s) => s && says(box.indexOf(s), what)); if (i < 0) throw new Error("no picture " + what); quick(p, i); };
globalThis.__players = [];
const WAND = "mcrpg:wand_frost", STAFF = "mcrpg:staff_archmage";
const fresh = (cls, items = {}, worn = {}) => { A.__test.sessions.clear(); ground.length = 0; under = "minecraft:stone"; carts = []; const p = person("p", cls); for (const [i, s] of Object.entries(items)) p.inv[i] = s; Object.assign(p.worn, worn); globalThis.__players = [p]; table(); p.location = { ...block.location, z: 1 }; return p; };
const it = (t, n) => new ItemStack(t, n);

const out = [], shot = (p, title, kind) => out.push({ title, kind, slots: box.map((s) => s && { id: s.typeId, n: s.amount, name: s.nameTag ?? "" }), bag: p.inv.map((s) => s && [s.typeId, s.amount]), full: 0 });
const pack = { 1: it("minecraft:diamond_sword"), 2: it("minecraft:bread", 12), 3: it(WAND), 9: S("firebolt", 4), 10: S("gust"), 11: S("empower", 3), 12: S("frost_armor", 3), 13: S("blink", 2), 14: S("storm_seal"), 15: it("minecraft:iron_helmet"), 18: S("twin", 2), 19: S("thunder_orb", 2), 20: it("minecraft:iron_ingot", 23), 21: S("ice_lance"), 22: S("meteor"), 23: S("swell"), 24: S("fire_seal"), 25: S("mana_tap"), 26: S("phase_step"), 27: S("soulbound"), 28: S("cleave") };
const find = (p, id) => p.inv.findIndex((s) => s?.typeId === typeIdOf(id)), add = (p, ...ids) => { for (const id of ids) quickIn(p, find(p, id)); }, wear = { Head: it("mcrpg:runecaster_helmet"), Chest: it("mcrpg:runecaster_chestplate"), Feet: it("minecraft:diamond_boots") };
{ const p = fresh("mage", { 0: it(STAFF), ...pack }, wear); p.inputInfo = { lastInputModeUsed: "Gamepad" }; use(p); add(p, "firebolt", "empower", "ice_lance", "twin", "fire_seal"); press(p, T.row + 1); add(p, "blink"); press(p, T.row + 3); add(p, "meteor", "swell"); press(p, T.row); tick(p, 60); shot(p, "A staff in your hand", "tv");
  add(p, "cleave"); shot(p, "A scroll that doesn't fit comes back", "tv"); press(p, T.row + 4); tick(p, 60); shot(p, "The seals", "tv"); press(p, T.bag + 2); add(p, "firebolt", "gust"); tick(p, 60); shot(p, "Another piece from your bag", "tv"); }
{ const p = fresh("mage", { 0: it(STAFF), ...pack }, wear); p.inputInfo = { lastInputModeUsed: "Touch" }; use(p); press(p, T.worn + 1); add(p, "frost_armor", "soulbound"); press(p, T.row + 2); add(p, "mana_tap"); press(p, T.row + 3); add(p, "phase_step"); press(p, T.row); tick(p, 60); shot(p, "The chestplate you wear", "phone"); }
{ const p = fresh("barbarian", { 0: it("minecraft:iron_axe"), 9: S("rend", 2), 10: S("bone_crack"), 11: S("widen"), 12: S("leap_slam"), 13: S("blood_taste") }, { Chest: it("minecraft:iron_chestplate") }); p.inputInfo = { lastInputModeUsed: "Gamepad" }; use(p); add(p, "leap_slam"); press(p, T.row + 2); add(p, "widen", "rend", "bone_crack"); tick(p, 60); shot(p, "Two Strike scrolls", "tv"); shot(p, "Two Strike scrolls, on a phone", "phone"); add(p, "rend"); shot(p, "A third one", "tv"); press(p, T.row); add(p, "rend"); shot(p, "A Strike scroll on a button", "phone"); press(p, T.worn + 1); press(p, T.row + 2); add(p, "blood_taste"); tick(p, 60); shot(p, "Armor", "phone"); }
for (const [mode, kind] of [["Gamepad", "tv"], ["Touch", "phone"]]) { const p = fresh("mage", { 0: it(STAFF), 9: S("homing"), 10: S("fireball"), 11: S("widen"), 12: S("frost_nova"), 13: S("arcane_shield"), 14: S("blizzard"), 15: S("meteor") }); p.inputInfo = { lastInputModeUsed: mode }; use(p); add(p, "homing", "fireball", "widen", "frost_nova", "arcane_shield"); shot(p, "Main and subs, just added", kind); tick(p, 60); shot(p, "Main and subs", kind); add(p, "blizzard", "meteor"); shot(p, "A fifth scroll", kind); }
{ const p = fresh("fighter", { 0: it("minecraft:iron_sword"), 9: S("cleave"), 10: S("lunge") }); p.inputInfo = { lastInputModeUsed: "KeyboardAndMouse" }; use(p); press(p, T.row + 1); add(p, "cleave", "lunge"); tick(p, 60); shot(p, "A Fighter's price is the longest", "tv"); }
// 0.65.0: the name tags with the main scroll on top, and on armor
for (const [mode, kind] of [["Gamepad", "tv"], ["Touch", "phone"]]) { const p = fresh("mage", { 0: it(STAFF), 9: S("fireball"), 10: S("frost_nova"), 11: S("blizzard"), 12: S("meteor"), 13: S("arcane_shield"), 14: S("frost_armor"), 15: S("blink") }, { Chest: it("mcrpg:runecaster_chestplate") }); p.inputInfo = { lastInputModeUsed: mode }; use(p); add(p, "fireball", "frost_nova", "blizzard", "meteor"); tick(p, 60); shot(p, "Four scrolls on a button", kind);
  press(p, T.worn + 1); add(p, "arcane_shield", "frost_armor"); tick(p, 60); shot(p, "Two scrolls on armor", kind); }
{ const p = fresh("ranger", { 0: it("minecraft:bow"), 5: it("minecraft:crossbow") }); p.inputInfo = { lastInputModeUsed: "Touch" }; use(p); shot(p, "A bow", "phone"); }
{ const p = fresh("mage", {}); use(p); shot(p, "No gear", "tv"); const q = fresh("fighter", Object.fromEntries([...Array(9).keys()].map((i) => [i, it("minecraft:iron_sword")]))); q.inputInfo = { lastInputModeUsed: "KeyboardAndMouse" }; use(q); shot(q, "Mouse and keyboard, nine swords", "tv"); }
{ const p = fresh("fighter", { 0: it("minecraft:iron_helmet"), 1: it("minecraft:iron_sword"), 2: S("shield_bash"), 3: S("cleave"), 30: it("minecraft:diamond_helmet") }); p.selectedSlotIndex = 1; p.inputInfo = { lastInputModeUsed: "Gamepad" }; use(p); shot(p, "John's table, Dec 30: a sword in hand, two helmets in the bag", "tv"); }
fs.writeFileSync(process.argv[2], JSON.stringify(out)); process.exit(0);
