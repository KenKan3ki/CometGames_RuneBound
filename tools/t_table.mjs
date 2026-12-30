// 0.45.0: the Arcane Table as a chest screen (engine/arcane_table.js). A small copy of the game's own slot rules (cursor, swap, quick move) moves things
// about, and after every step everything real is counted: no scroll and no piece of gear may be lost or doubled.
import { ItemStack, system } from "@minecraft/server";
import fs from "fs";
import { player as mockPlayer, world } from "./sim.mjs";
await import("./s/main.js");
const { st } = await import("./s/engine/state.js"), A = await import("./s/engine/arcane_table.js"), G = await import("./s/engine/gear.js"), C = await import("./s/engine/classes.js"), { get, typeIdOf, idOfType } = await import("./s/engine/registry.js"),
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
  const bag = { size: 36, get emptySlotsCount() { return inv.filter((x) => !x).length; }, getItem: (i) => { did.bagRead++; return inv[i]?.clone(); }, setItem: (i, s) => { did.bagWrote++; inv[i] = s?.clone(); p.changed?.push(i); }, addItem: (s) => { const rest = fill(inv, s.clone(), (i) => p.changed?.push(i)); return rest; } };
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
/** How many slots the script read and wrote: the table's and the bag's. EVERY=2 is for the versions that looked every other tick (0.45.0 to 0.54.0). */
const did = { read: 0, wrote: 0, bagRead: 0, bagWrote: 0 }, EVERY = +(process.env.EVERY ?? 1);
function table(n = SLOTS) {
  box = Array(n).fill(undefined); const b = box;
  const c = { size: n, get emptySlotsCount() { did.read++; return n - b.filter(Boolean).length; }, getItem: (i) => { did.read++; return b[i]?.clone(); }, setItem: (i, s) => { if (i >= n) throw new Error("no such slot"); did.wrote++; b[i] = s?.clone(); } };
  return block = { typeId: "mcrpg:arcane_table", location: { x: 5 * placed++, y: 64, z: 0 }, dimension: dim, getComponent: () => (n ? { container: c } : undefined), box: b };
}
/** Tell the script about each slot of the bag that changed, like playerInventoryItemChange. */
function events(p) { for (let k = 0; p.changed?.length && k < 200; k++) { const i = p.changed.shift(), ev = { player: p, itemStack: p.inv[i]?.clone(), slot: i }; CO.pressed(ev); A.onBag(ev); } p.changed = []; }
const tick = (p, n = 1) => { for (let i = 0; i < 2 * n; i++) { system.currentTick++; if (system.currentTick % EVERY === 0) A.tickTables(); } if (p) events(p); };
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
/** What the screen is told about the rows, in the title's codes: the open one, and the names of those that show. */
const open = () => [0, 1, 2, 3, 4].findIndex((r) => says(50, T.view + r)), names = () => [0, 1, 2, 3, 4].filter((r) => says(50, T.on + r)).map((r) => (r === SEALS ? "Seals" : shown(A.ACT.slice(...[[0, 1], [1, 2], [2, 3], [3, 4]][r]).concat({ 0: ["draw", "bolt", "hurt"], 1: ["draw_sneak", "land"], 2: ["arrow_hit", "kill"], 3: ["low_hp"] }[r]).find((a) => says(50, T.act + A.ACT.indexOf(a)))))),
  places = () => 4 + 2 * [0, 1, 2].findIndex((k) => says(50, T.size + k)), sockets = () => 1 + [0, 1, 2].findIndex((k) => says(50, T.seals + k));
/** What the screen is told about a row's scrolls, in the price's codes: M the main one, s a sub (on the open row). */
const marked = (r) => [...Array(8).keys()].map((k) => (says(51, T.main + 8 * r + k) ? "M" : r === open() && says(51, T.sub + k) ? "s" : "-")).join("");
const { triggerName } = await import("./s/engine/glyphs.js"), { ACTIONS } = await import("./s/engine/config.js");
const shown = (a, mode = says(50, T.keys) ? "kb" : "ps") => (a === "draw_sneak" ? "Crouch + draw" : triggerName(ACTIONS.find((x) => x.id === a), mode));   // the full name is too long for a phone
const press = (p, what, late) => { const i = box.findIndex((s) => s && says(box.indexOf(s), what)); if (i < 0) throw new Error("no picture " + what); quick(p, i, late); };
globalThis.__players = [];
const WAND = "mcrpg:wand_frost", STAFF = "mcrpg:staff_archmage";
const fresh = (cls, items = {}, worn = {}) => { A.__test.sessions.clear(); ground.length = 0; under = "minecraft:stone"; carts = []; const p = person("p", cls); for (const [i, s] of Object.entries(items)) p.inv[i] = s; Object.assign(p.worn, worn); globalThis.__players = [p]; table(); p.location = { ...block.location, z: 1 }; return p; };
const it = (t, n) => new ItemStack(t, n);

// ---- the list: everything that takes scrolls, held or not
{ const p = fresh("mage", { 0: it("minecraft:bread", 3), 4: it("minecraft:diamond_sword"), 12: it(WAND), 20: it("minecraft:iron_helmet"), 21: it("minecraft:elytra"), 30: it("minecraft:iron_pickaxe") }, { Head: it("mcrpg:runecaster_helmet"), Feet: it("minecraft:diamond_boots") });
  const all = count(p); ok(use(p), "the table opens");
  ok(SLOT.worn.map(name).join() === "Runecaster's Hood,,,Diamond Boots" && says(42, T.none), `what you wear: ${SLOT.worn.map(name)}`);
  ok(SLOT.bag.map(name).join() === "Diamond Sword,Frost Wand,Iron Helmet,Elytra,", `and what's in your bag, no pickaxe or bread: ${SLOT.bag.map(name)}`);
  ok(name(SLOT.medal) === "Runecaster's Hood" && says(41, T.open), "nothing that takes scrolls in your hand: the first piece you wear is on the table");
  ok(names().join() === "Get hurt,Land,Kill a mob,Low health,Seals", `with armor's triggers: ${names()}`);
  press(p, T.bag + 1); ok(name(SLOT.medal) === "Frost Wand" && p.inv[12]?.typeId === WAND && names().join() === "Use,Crouch + use,Hit a mob,Hold use,Seals", `press the wand: it's on the table and still in your bag (${names()})`);
  press(p, T.bag + 2); ok(name(0) === "Iron Helmet" && names()[0] === "Get hurt", "a helmet in the bag has a helmet's triggers"); press(p, T.worn + 3); ok(name(0) === "Diamond Boots" && says(44, T.open) && !says(46, T.open), "the boots you wear, without taking them off");
  ok(p.worn.Feet && count(p) === all && !p.inv.some(isGhost), "nothing moved, no picture left in the bag"); }
// John's PS5, Dec 30: pressing the Bow again and again never chose it. Its picture flew to a free slot in front of the real one, and the table looked before it heard
// of the press: two bows, and the first was gone by the time it looked for it
{ const p = fresh("fighter", { 0: it("minecraft:iron_sword"), 1: it("minecraft:bread"), 2: it("minecraft:iron_helmet"), 9: it("mcrpg:cheese", 2), 11: it("minecraft:bow") }); const all = count(p); use(p); press(p, T.bag + 1, true); ok(name(0) === "Iron Helmet", "the helmet");
  press(p, T.bag + 2, true); ok(name(0) === "Bow" && says(47, T.open) && !p.inv.some(isGhost), `the Bow, heard late, with a free slot in front of it: ${name(0)}`); press(p, T.bag, true); ok(name(0) === "Iron Sword", `and back: ${name(0)}`); for (let k = 0; k < 6; k++) { press(p, T.bag + (k % 3), true); ok(name(0) === ["Iron Sword", "Iron Helmet", "Bow"][k % 3], `press ${k}: ${name(0)}`); }
  p.inv[3] = box[47].clone(); ok(G.allGear(p).length === 3, "a picture in the bag is never a piece of gear"); p.inv[3] = undefined; ok(count(p) === all, "counted"); }
// the held weapon first; many pieces turn pages
{ const p = fresh("fighter", Object.fromEntries([...Array(12).keys()].map((i) => [i, it("minecraft:iron_sword")]))); p.selectedSlotIndex = 7; use(p);
  ok(A.__test.sessionOf(p).ref.slot === 7, "the weapon in your hand is on the table when you open it"); const seen = new Set();
  for (let k = 0; k < 3; k++) { SLOT.bag.forEach((i, j) => { if (says(i, T.bag + j)) seen.add(A.__test.sessionOf(p).list[j].slot); }); if (k === 0) ok(name(49) === "Page 1 of 3", name(49)); press(p, T.more); }
  ok(seen.size === 12, `12 swords on 3 pages: ${seen.size}`);
  // identical ones: the one you press gets the scroll, and only that one
  p.inv[20] = S("cleave"); press(p, T.bag + 2); quickIn(p, 20); ok(p.inv.slice(0, 12).map((s) => list(s, 0).replaceAll(",", "")).join() === ",,cleave,,,,,,,,,", `identical swords: only the third got it (${p.inv.slice(0, 12).map((s) => list(s, 0).replaceAll(",", ""))})`); }

// ---- scrolls in and out, every way the game lets you
{ const p = fresh("mage", { 0: it(STAFF), 9: S("firebolt", 5), 10: S("gust"), 11: S("empower", 2), 12: S("fire_seal"), 13: S("cleave"), 14: it("minecraft:dirt", 30), 15: S("twin"), 16: S("storm_seal") });
  const all = count(p); use(p); ok(row(0) === ",,,,,,,", "8 empty places on the open trigger, really empty"); ok([1, 2, 3].every((r) => row(r) === ",,,,,,,"), "the other triggers' too: a new trigger writes none of them again");
  quickIn(p, 9); ok(list(p.inv[0], 0) === "firebolt,,,,,,," && p.inv.find((s) => s?.typeId === typeIdOf("firebolt"))?.amount === 4 && row(0).startsWith("firebolt,,"), `a quick move puts one on, the other 4 come back (${row(0)})`); ok(count(p) === all, "counted");
  quickIn(p, 11); ok(list(p.inv[0], 0) === "empower,firebolt,,,,,,", `a rune goes in front of the skill it changes: ${list(p.inv[0], 0)}`);
  click(p, p.inv, 10); click(p, box, at(0, 5)); ok(!p.cursor && list(p.inv[0], 0) === "empower,firebolt,,,,gust,,", `dropped with the cursor: just where you put it (${list(p.inv[0], 0)})`);
  quickIn(p, 13); ok(p.inv.some((s) => s?.typeId === typeIdOf("cleave")) && /Only Mage skills/.test(name(50)), `a Fighter's scroll comes back: ${name(50)}`);
  quickIn(p, 14); ok(p.inv.some((s) => s?.typeId === "minecraft:dirt" && s.amount === 30) && /Only scrolls/.test(name(50)), `dirt too: ${name(50)}`);
  quickIn(p, 12); ok(list(p.inv[0], SEALS) === "fire_seal,," && /in Seals/.test(name(50)), `a seal finds its own place: ${name(50)}`); quickIn(p, 16); ok(list(p.inv[0], SEALS) === "fire_seal,," && /One imbue seal/.test(name(50)), `one imbue seal: ${name(50)}`);
  ok(count(p) === all, "counted"); ok(/^\d+ of \d+ mana$/.test(name(51)), `the price: ${name(51)}`);
  press(p, T.row + 1); ok(open() === 1 && row(1) === ",,,,,,," && row(0) === "empower,firebolt,,,,gust,,", `the next trigger: ${row(0)}`);
  quickIn(p, p.inv.findIndex((s) => s?.typeId === typeIdOf("firebolt"))); ok(list(p.inv[0], 1) === "firebolt,,,,,,,", "the same scroll on a second trigger: it goes to the open one, though the first has the first empty slot"); press(p, T.row);
  quick(p, at(0, 5)); ok(list(p.inv[0], 0) === "empower,firebolt,,,,,," && p.inv.some((s) => real(s) && s.typeId === typeIdOf("gust")), "quick move out: it's a real scroll in your bag"); ok(count(p) === all, "counted");
  quick(p, at(0, 1), true); ok(list(p.inv[0], 0) === "empower,,,,,,," && count(p) === all, "the same when the bag's event comes after the table's own look"); quickIn(p, p.inv.findIndex((s) => s?.typeId === typeIdOf("firebolt")));
  click(p, box, at(0, 1)); ok(isGhost(p.cursor) && row(0) === "empower,,,,,,,", "picked up with the cursor: its place shows empty"); click(p, box, at(0, 4)); ok(!p.cursor && list(p.inv[0], 0) === "empower,,,,firebolt,,,", `moved along the circle: ${list(p.inv[0], 0)}`);
  click(p, box, at(0, 4)); click(p, p.inv, 30); ok(list(p.inv[0], 0) === "empower,,,,,,," && p.inv.filter((s) => s?.typeId === typeIdOf("firebolt")).every(real) && count(p) === all, "put down in the bag: real");
  click(p, box, at(0, 0)); drop(p); ok(list(p.inv[0], 0) === "empower,,,,,,," && !ground.length, "a picture thrown on the ground is nothing: the scroll is still on the staff"); tick(p, 60); ok(row(0) === "empower,,,,,,,", "and shows again");
  const f = p.inv.findIndex((s) => s?.typeId === typeIdOf("firebolt")); click(p, p.inv, f); click(p, box, at(0, 0)); ok(list(p.inv[0], 0).startsWith("firebolt,") && p.inv.some((s) => s?.typeId === typeIdOf("empower") && real(s)), "onto a full place: they swap, the old one is in your bag"); click(p, p.inv, 35); ok(!p.inv[35] && count(p) === all, "and the picture on the cursor is worth nothing");
  click(p, p.inv, p.inv.findIndex((s) => s?.typeId === typeIdOf("firebolt"))); click(p, box, at(0, 0)); click(p, p.inv, 35); ok(count(p) === all, "the same scroll onto itself: counted"); }
// runes, idle marks and messages
{ const p = fresh("mage", { 0: it(STAFF), 9: S("empower"), 10: S("blink"), 11: S("twin"), 12: S("firebolt") }), all = count(p); use(p);
  quickIn(p, 9); ok(/Now add a skill/.test(name(50)), name(50)); quickIn(p, 10); const works = R.runeFits(get("empower"), get("blink")); ok(works || (/nothing/.test(name(50)) && says(51, T.idle)), `a rune with nothing to do says so: ${name(50)}`);
  quickIn(p, 11); if (!R.runeFits(get("twin"), get("blink"))) ok(/does nothing on Blink/.test(name(50)) && p.inv.some((s) => s?.typeId === typeIdOf("twin")), `and one that fits nothing here stays yours: ${name(50)}`); quickIn(p, 12); quickIn(p, p.inv.findIndex((s) => s?.typeId === typeIdOf("twin"))); ok(list(p.inv[0], 0).includes("twin,firebolt"), list(p.inv[0], 0)); ok(count(p) === all, "counted"); }
// full circle, armor's own rules, a class rune
{ const p = fresh("mage", { 0: it("mcrpg:wand"), 9: S("firebolt", 9), 10: S("frost_armor", 2), 11: S("soulbound"), 12: S("carnage") }, { Chest: it("minecraft:iron_chestplate") }), all = count(p); use(p);
  ok(places() === 4, "a wand has 4 places"); for (let k = 0; k < 5; k++) quickIn(p, p.inv.findIndex((s) => s?.typeId === typeIdOf("firebolt"))); ok(list(p.inv[0], 0) === "firebolt,firebolt,firebolt,firebolt" && p.inv.find((s) => s?.typeId === typeIdOf("firebolt")).amount === 5, `4 fit: ${name(50)}`);
  press(p, T.worn + 1); ok(name(0) === "Iron Chestplate", "the chestplate you wear"); quickIn(p, p.inv.findIndex((s) => s?.typeId === typeIdOf("firebolt"))); ok(/button of your weapon/.test(name(50)), name(50)); quickIn(p, p.inv.findIndex((s) => s?.typeId === typeIdOf("frost_armor"))); ok(list(p.worn.Chest, 0).startsWith("frost_armor,"), `an armor skill goes on: ${list(p.worn.Chest, 0)}`);
  press(p, T.row + 4); ok(row(0) === "frost_armor,,,,,,," && box.slice(33, 36).every((s) => !s) && sockets() === 2 && open() === SEALS, "seals: 2 places on iron"); quickIn(p, p.inv.findIndex((s) => s?.typeId === typeIdOf("frost_armor"))); ok(/Pick a trigger/.test(name(50)), name(50)); quickIn(p, 11); ok(list(p.worn.Chest, SEALS) === "soulbound,", name(50)); ok(count(p) === all, "counted");
  press(p, T.bag); press(p, T.row + 1); quickIn(p, 12); ok(/rune|caster/.test(name(50)), `Carnage on a wand: ${name(50)}`); ok(count(p) === all, "counted"); }

// a scroll that goes on one trigger only (0.55.0), and a weapon of ours with Hold
{ const p = fresh("fighter", { 0: it("mcrpg:iron_sabre"), 9: S("last_light") }, { Chest: it("minecraft:iron_chestplate") }), all = count(p); use(p); ok(names().join() === "Use,Crouch + use,Hit a mob,Hold use,Seals", `a sabre has Hold: ${names()}`); press(p, T.worn + 1);
  quickIn(p, 9); ok(/goes on Low health/.test(name(50)) && list(p.worn.Chest, 0) === ",,,,,", `Last Light on Get hurt: ${name(50)}`); press(p, T.row + 3); quickIn(p, p.inv.findIndex((s) => s?.typeId === typeIdOf("last_light"))); ok(list(p.worn.Chest, 3).startsWith("last_light") && count(p) === all, `and on Low health: ${list(p.worn.Chest, 3)} ${name(50)}`); }

// ---- gear on the table by hand, and gear that moves while it's there
{ const p = fresh("fighter", { 0: it("minecraft:bread"), 5: it("minecraft:diamond_sword"), 6: it("minecraft:iron_sword"), 9: S("cleave", 3), 10: it("minecraft:iron_boots") }), all = count(p); use(p); ok(name(0) === "Diamond Sword", "the first in the bag");
  quickIn(p, 6); ok(name(0) === "Iron Sword" && p.inv[6]?.typeId === "minecraft:iron_sword", "a quick move on another piece: back in its place, and on the table"); click(p, p.inv, 10); click(p, box, 0); ok(name(0) === "Iron Boots" && p.inv.some((s) => s?.typeId === "minecraft:iron_boots") && isGhost(p.cursor), "dropped in the middle of the circle"); click(p, p.inv, 33); ok(!p.inv[33] && count(p) === all, "counted");
  quickIn(p, 5); quickIn(p, 9); ok(list(p.inv[5], 0).startsWith("cleave"), "a scroll on the diamond sword"); click(p, p.inv, 5); click(p, p.inv, 25); quickIn(p, p.inv.findIndex((s) => s?.typeId === typeIdOf("cleave"))); ok(list(p.inv[25], 0) === "cleave,cleave,,,," && !list(p.inv[6], 0).includes("cleave"), "moved in the bag while it's on the table: still the same sword");
  click(p, p.inv, 25); const c = p.inv.findIndex((s) => s?.typeId === typeIdOf("cleave")); ok(!A.__test.pieceOf(p, A.__test.sessionOf(p)), "sword on the cursor: not on you"); { const s = p.inv[c]; p.inv[c] = undefined; box[SLOT.medal] = s; tick(p); } ok(p.inv.some((s) => s?.typeId === typeIdOf("cleave")) && count(p) === all, `then a scroll just comes back: ${name(50)}`);
  drop(p); tick(p, 3); ok(count(p) === all && list(ground[0], 0) === "cleave,cleave,,,,", "thrown away with its scrolls on it"); }

// ---- pictures put where they don't belong
{ const p = fresh("mage", { 0: it(STAFF), 9: S("firebolt"), 10: S("gust") }); use(p); quickIn(p, 9); quickIn(p, 10); const all = count(p), was = JSON.stringify(box.map((s) => s?.nameTag));
  click(p, box, at(0, 0)); click(p, box, at(0, 1)); ok(isGhost(p.cursor) && list(p.inv[0], 0) === "gust,firebolt,,,,,,", `one picture dropped on another: they change places (${list(p.inv[0], 0)})`); drop(p); tick(p, 60); ok(row(0) === "gust,firebolt,,,,,,", "and both show");
  click(p, box, at(0, 0)); click(p, box, SLOT.medal); drop(p); tick(p, 60); ok(name(0) === "Archmage Staff" && row(0) === "gust,firebolt,,,,,,", "a scroll's picture in the middle: the staff is back"); click(p, box, SLOT.medal); click(p, box, at(0, 1)); drop(p); tick(p, 60); click(p, box, SLOT.medal); click(p, box, at(0, 6)); tick(p, 60);
  ok(name(0) === "Archmage Staff" && row(0) === "gust,firebolt,,,,,," && count(p) === all, `the staff's picture on a scroll or an empty place: gone, all as it was (${row(0)})`); }
// a scroll that arrives while other rows are empty and the open one is full
{ const p = fresh("mage", { 0: it("mcrpg:wand"), 9: S("firebolt", 9), 10: S("fire_seal") }), all = count(p); use(p); press(p, T.row + 1); for (let k = 0; k < 5; k++) quickIn(p, p.inv.findIndex((s) => s?.typeId === typeIdOf("firebolt")));
  ok(list(p.inv[0], 1) === "firebolt,firebolt,firebolt,firebolt" && list(p.inv[0], 0) === ",,," && /Every slot is full|at most/.test(name(50)), `the open trigger is full: it comes back, and none lands on a closed one (${name(50)})`); quickIn(p, 10); ok(list(p.inv[0], SEALS).startsWith("fire_seal") && count(p) === all, "a seal still goes on"); }

// ---- how much it reads and writes (0.45.0 to 0.54.0: 16 slots written for a new trigger, 1,760 read in an idle second)
{ const p = fresh("mage", { 0: it(STAFF), 1: it("minecraft:diamond_sword"), 3: it(WAND), 9: S("firebolt", 5), 10: S("gust"), 11: S("empower", 2), 12: S("fire_seal"), 14: it("minecraft:dirt", 30), 15: S("meteor"), 16: S("blink") }, { Head: it("mcrpg:runecaster_helmet"), Chest: it("mcrpg:runecaster_chestplate") }); C.setClass(p, "mage");
  use(p); quickIn(p, 9); quickIn(p, 11); quickIn(p, 12); press(p, T.row + 1); quickIn(p, 16); press(p, T.row); tick(p, 60);
  const cost = (what, f, wrote, read) => { tick(p, 10); Object.assign(did, { read: 0, wrote: 0, bagRead: 0, bagWrote: 0 }); f(); const reads = did.read + did.bagRead; console.log(`cost: ${what}: ${did.wrote} table slots written, ${reads} read`); ok(did.wrote <= wrote && reads <= read, `${what}: at most ${wrote} written, ${read} read`); };
  cost("a second with nothing touched", () => tick(p, 10), 0, 400);
  cost("press another trigger", () => press(p, T.row + 1), 3, 250); cost("back to the first", () => press(p, T.row), 3, 250); cost("press the seals", () => press(p, T.row + 4), 3, 250); press(p, T.row);
  cost("press the wand in the bag", () => press(p, T.bag + 2), 9, 300); cost("back to the staff", () => press(p, T.bag), 9, 300); cost("press a helmet you wear", () => press(p, T.worn), 9, 300); press(p, T.bag);
  cost("put a scroll on", () => quickIn(p, 10), 5, 500); cost("take a scroll out", () => quick(p, at(0, 1)), 5, 500); }

// ---- a full bag
{ const p = fresh("mage", { 0: it(WAND), 1: S("firebolt") }); use(p); quickIn(p, 1); for (let i = 1; i < 36; i++) p.inv[i] = it("minecraft:dirt", 64); tick(p, 60); const all = count(p); ok(/bag is full/.test(name(50)), name(50));
  quick(p, at(0, 0)); ok(list(p.inv[0], 0).startsWith("firebolt") && count(p) === all, "a full bag: the scroll stays on the wand"); quick(p, 37); ok(open() === 0, "and a press does nothing"); click(p, box, at(0, 0)); click(p, p.inv, 9); ok(count(p) === all, "swapped with the dirt on the cursor: counted"); click(p, box, at(0, 3)); close(p); ok(count(p) === all, `and closed with it: counted (${ground.length} on the ground)`); }

// ---- closing, breaking, leaving, dying: at any moment
const busy = () => { const p = fresh("mage", { 0: it(STAFF), 9: S("firebolt", 5), 10: S("gust"), 11: S("fire_seal") }, { Chest: it("minecraft:iron_chestplate") }); use(p); quickIn(p, 9); quickIn(p, 10); quickIn(p, 11); return p; };
{ const p = busy(), all = count(p); close(p); ok(count(p) === all, "closed: counted"); ok(!box.some(real), "nothing real in the table"); tick(p, 110); ok(!box.some(Boolean) && !A.__test.sessions.size, "a while later the pictures are gone too"); use(p); ok(row(0).startsWith("firebolt,gust"), "opened again: all there"); }
{ const p = busy(), all = count(p); click(p, box, at(0, 0)); close(p); ok(count(p) === all, "closed with a picture on the cursor: counted"); }
{ const p = busy(), all = count(p); const drops = box.splice(0, SLOTS, ...Array(SLOTS)); block.typeId = "minecraft:air"; drops.forEach((s) => s && dim.spawnItem(s)); tick(p, 3); ok(!ground.length && count(p) === all && !A.__test.sessions.size, "the table breaks while you use it: it drops nothing, and nothing is missing"); }
{ const p = busy(), all = count(p); const it0 = box[at(0, 0)]; p.cursor = it0; box[at(0, 0)] = undefined; p.isValid = false; globalThis.__players = []; tick(); ok(!A.__test.sessions.size && !box.some(real), "you leave the world with a scroll in the air"); p.cursor = undefined; p.isValid = true; globalThis.__players = [p]; ok(count(p) === all, "it's still on the staff"); use(p); ok(row(0).startsWith("firebolt,gust"), "and on the table again"); }
{ const p = busy(), all = count(p); p.hp = 0; tick(p); ok(!A.__test.sessions.size && count(p) === all, "you die at the table: counted"); }
{ const p = busy(), all = count(p); box[at(0, 5)] = p.inv[9]; p.inv[9] = undefined; A.end(A.__test.sessionOf(p), p); ok(!box.some(Boolean) && count(p) === all, "closed in the very tick a scroll landed: it's back in the bag"); }
{ const p = busy(); A.__test.sessions.clear(); use(p); ok(row(0).startsWith("firebolt,gust") && !box.some(real), "scripts restarted (a crash): old pictures are drawn over"); }

// ---- two players, a hopper, sneaking
{ const p = busy(), q = person("q", "fighter"); q.inv[0] = it("minecraft:iron_sword"); q.location = { ...block.location, z: 1 }; p.location = { ...block.location, z: 1 }; globalThis.__players = [p, q]; const all = count(p, q);
  ok(!use(q) && q.bar === undefined && st(q).refused.at > 0, "the second player can't open it, and hears it"); ok(!use(q, block, { isFirstEvent: false }), "not by holding the button either"); ok(row(0).startsWith("firebolt"), "the first one's screen is untouched");
  close(p); ok(use(q) && name(0) === "Iron Sword", "once the first is done, they can"); p.changed = []; { const s = new ItemStack(typeIdOf("firebolt")); s.nameTag = "§r§g§h§r" + tok(T.scroll) + "§r§0§r§0§r§fFirebolt"; q.inv[8] = s; q.changed = [8]; events(q); } ok(!q.inv[8] && count(p, q) === all, "a picture of someone else's scroll gives nothing");
  q.location = { x: 500, y: 64, z: 0 }; tick(q); ok(!A.__test.sessions.size && !box.some(Boolean), "walked off: free, and empty"); }
{ const p = busy(); under = "minecraft:hopper"; tick(p); ok(!box.some(Boolean), "a hopper put under it: the pictures are gone at once"); ok(!use(p) && p.bar === undefined && st(p).refused.at > 0, "with a hopper under it, it doesn't open"); under = "minecraft:stone"; carts = [1]; ok(!use(p), "a hopper minecart too"); carts = []; ok(use(p), "gone: it opens"); }
{ const p = fresh("mage", { 0: it(WAND) }); p.isSneaking = true; ok(use(p) && !A.__test.sessions.size, "sneaking with an item: the item is used, no table"); }
// ---- where a rune lands, and what's refused with a reason (moved here from the old table's tests in 0.60.0)
{ const p = fresh("mage", { 0: it("mcrpg:wand") }); ["firebolt", "homing", "blink", "far_reach"].forEach((id, k) => { p.inv[10 + k] = S(id); }); const all = count(p); use(p); for (const k of [10, 11, 12, 13]) quickIn(p, k);
  ok(list(p.inv[0], 0).startsWith("homing,firebolt,far_reach,blink") && count(p) === all, `Far Reach goes in front of the last skill it works on: ${list(p.inv[0], 0)}`); }
{ const p = fresh("summoner", { 0: it("mcrpg:summoning_staff"), 10: S("summon_wolf"), 11: S("homing") }); const all = count(p); use(p); quickIn(p, 10); quickIn(p, 11);
  ok(list(p.inv[0], 0).startsWith("summon_wolf,,") && /does nothing on Summon Spirit Wolf/.test(name(50)) && count(p) === all, `Homing on a summon comes back: ${name(50)}`); }
{ const p = fresh("fighter", { 0: it("minecraft:diamond_sword"), 10: S("fire_seal"), 11: S("frost_seal") }); const all = count(p); use(p); quickIn(p, 10); quickIn(p, 11);
  ok(list(p.inv[0], SEALS) === "fire_seal,," && /One imbue seal per item: take Fire Seal out first/.test(name(50)) && count(p) === all, `a second imbue seal comes back: ${name(50)}`); }

// ---- someone else's gear, and what a smaller item no longer holds
{ const p = fresh("mage", { 0: it(WAND), 3: it(STAFF) }), d = load(p.inv[0]); d.owner = "x"; d.ownerName = "Sam"; d.seals[0] = "fire_seal"; G.writeGear(p.inv[0], d); use(p); ok(name(0) === "Archmage Staff" && says(45, T.locked), "a wand bound to someone else: the next piece"); press(p, T.bag); ok(name(0) === "Archmage Staff" && /Bound to Sam/.test(name(50)), name(50)); quickIn(p, 0); ok(p.inv[0]?.typeId === WAND && name(0) === "Archmage Staff", "and it won't go on by hand"); }
{ const p = fresh("mage", { 0: it("mcrpg:wand") }); p.inv[0].setDynamicProperty("mcrpg:gear", JSON.stringify({ v: 1, binds: { use: ["firebolt", 0, 0, 0, "gust"], hurt: ["blink"] }, seals: [] })); const all = count(p); use(p); ok(p.inv.some((s) => real(s) && s.typeId === typeIdOf("gust")) && p.inv.some((s) => real(s) && s.typeId === typeIdOf("blink")) && count(p) === all, `scrolls in places it no longer has come back to you, once: ${all} ${count(p)}`); }

// ---- an old table
{ const p = fresh("mage", { 0: it(WAND) }); const old = table(0); let now; const d2 = { ...dim, setBlockType: (l, t) => { if (t !== "minecraft:air") now = table(SLOTS); }, getBlock: () => now }; old.dimension = d2; A.renew(old, p); ok(now && p.bar === undefined, "an old table gets its slots, with no text"); now = undefined; A.renew(block, p); ok(!now, "a table that has its slots is left alone"); }

// ---- thousands of random moves, every class: nothing lost, nothing doubled
let seed = +(process.env.SEED ?? 7); const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); };
const { all: every } = await import("./s/engine/registry.js"); let moves = 0;
for (const cls of C.CLASSES.filter((c) => c.ready)) {
  const weapons = { mage: [STAFF, "mcrpg:wand"], fighter: ["minecraft:diamond_sword", "mcrpg:stone_sabre"], barbarian: ["minecraft:netherite_axe", "mcrpg:iron_great_axe"], vanguard: ["minecraft:mace", "mcrpg:diamond_hammer"], ranger: ["minecraft:bow", "minecraft:crossbow"], rogue: ["mcrpg:dagger"], cleric: ["mcrpg:sceptre"], bard: ["mcrpg:guitar"], summoner: ["mcrpg:summoning_staff"], necromancer: ["mcrpg:scythe"] }[cls.id];
  const p = fresh(cls.id, {}, { Chest: it("minecraft:diamond_chestplate"), Head: it("minecraft:leather_helmet") }), pool = every().filter((d) => d.type !== "spell" || d.cls === cls.id || rnd(12) === 0);
  weapons.forEach((w, i) => { p.inv[i] = it(w); p.inv[i + 4] = it(w); }); for (let i = 9; i < 33; i++) p.inv[i] = S(pool[rnd(pool.length)].id, 1 + rnd(3)); p.inv[33] = it("minecraft:iron_boots"); p.inv[34] = it("minecraft:dirt", 9);
  // the bag's stacks were made by hand: merge none, just count
  let all = count(p); use(p); ok(A.__test.sessions.size === 1, `${cls.id}: open`);
  for (let k = 0; k < 900; k++) {
    const what = rnd(20), was = count(p); let did;
    if (what < 6) { const i = rnd(36); did = `quick in ${i} ${p.inv[i]?.typeId}`; if (!p.cursor) quickIn(p, i); }
    else if (what < 9) { const i = rnd(36); did = `quick out ${i}`; if (!p.cursor && (i > 0 && !says(i, T.none) && !says(i, T.hidden))) quick(p, i, rnd(2) === 0); }
    else if (what < 11) { const t = [T.row + rnd(5), T.worn + rnd(2), T.bag + rnd(5), T.more][rnd(4)], i = SLOT.rows.concat(SLOT.worn, SLOT.bag).find((x) => says(x, t)); did = `press ${t}`; if (i && !p.cursor) quick(p, i, rnd(2) === 0); }
    else if (what < 15) { const i = rnd(36); did = `click bag ${i}`; click(p, p.inv, i); }
    else if (what < 18) { const s = A.__test.sessionOf(p), i = rnd(6) ? at(s?.view ?? 0, rnd((s?.view ?? 0) === SEALS ? 3 : 8)) : 0; did = `click table ${i}`; if (!says(i, T.none) && !says(i, T.hidden)) click(p, box, i); }
    else if (what === 18) { did = "drop"; if (p.cursor && isGhost(p.cursor)) drop(p); }
    else { did = "close and open"; close(p); if (rnd(3) === 0) A.__test.sessions.clear(); use(p); }
    moves++; const now = count(p); if (now !== all) { ok(false, `${cls.id} move ${k} (${did}): was ${was}\n     is ${now}`); all = now; if (bad > 6) break; }
    if (p.inv.some((s) => s && isGhost(s))) { ok(false, `${cls.id}: a picture stayed in the bag after ${did}`); break; } if (box.some(real)) { ok(false, `${cls.id}: something real stayed in the table after ${did}`); break; }
    for (const g of G.allGear(p)) for (const [a, l] of Object.entries(g.data.binds)) for (const id of l) if (id && get(id).type === "seal") ok(false, `a seal on ${a}`);
  }
}
console.log(`${moves} random moves counted`);

// ---- 0.65.0: the MAIN and SUB name tags, on a button and on armor; a scroll alone, a Strike scroll, a song or another class's gets none
{ const p = fresh("mage", { 0: it(STAFF), 9: S("fireball"), 10: S("frost_nova"), 11: S("blizzard"), 12: S("homing"), 13: S("arcane_shield"), 14: S("frost_armor"), 15: S("storm_seal") }, { Chest: it("mcrpg:runecaster_chestplate") }); use(p);
  const add = (id) => quickIn(p, p.inv.findIndex((s) => s?.typeId === typeIdOf(id))), tags = () => marked(open());
  add("homing"); add("fireball"); ok(tags() === "--------", `one scroll on its own: no tag (${tags()})`); add("frost_nova"); ok(tags() === "-Ms-----", `a second one: main and sub (${tags()})`); add("blizzard"); ok(tags() === "-Mss----", `and a third (${tags()})`);
  quick(p, at(0, 1)); ok(tags() === "--Ms----", `the main one taken out: the next is the main one (${tags()})`); add("storm_seal"); press(p, T.row + 4); ok(tags().startsWith("---"), "seals have none"); ok(marked(0) === "--M-----", `the small copy in the first row still has its gold rim (${marked(0)})`);
  press(p, T.worn + 1); add("arcane_shield"); add("frost_armor"); ok(tags() === "Ms------", `armor too (${tags()})`); ok(box.every((s) => !s?.nameTag || s.nameTag.startsWith("§")), "no name starts with a digit: the game's screens would read it as a number (seen on John's PS5, Dec 30)");
  const q = fresh("barbarian", { 0: it("minecraft:iron_axe"), 9: S("rend"), 10: S("bone_crack") }); use(q); press(q, T.row + 2); quickIn(q, 9); quickIn(q, 10); ok([0, 1].every((k) => box[at(2, k)]) && marked(2) === "--------", "Strike scrolls have none");
  const b = fresh("bard", { 0: it("mcrpg:guitar"), 9: S("song_of_valor"), 10: S("song_of_haste") }); use(b); quickIn(b, 9); quickIn(b, 10); ok([0, 1].every((k) => box[at(0, k)]) && marked(0) === "--------", "nor songs"); }

// ---- a name holds 255 letters at most: a full circle with tags on every trigger
{ const p = fresh("mage", { 0: it(STAFF), ...Object.fromEntries(["fireball", "frost_nova", "blizzard", "homing"].map((id, i) => [9 + i, S(id, 40)])) }); use(p); let most = 0;
  for (let r = 0; r < 4; r++) { press(p, T.row + r); for (const id of ["fireball", "frost_nova", "blizzard", ...Array(5).fill("homing")]) { quickIn(p, p.inv.findIndex((s) => real(s) && s.typeId === typeIdOf(id))); most = Math.max(most, ...box.map((s) => s?.nameTag?.length ?? 0)); } } ok(most > 60 && most <= 200, `the longest name: ${most}`); }

// ---- the files
const walk2 = (c, see) => { if (Array.isArray(c)) c.forEach((x) => walk2(x, see)); else if (c && typeof c === "object") { see(c); Object.values(c).forEach((v) => walk2(v, see)); } };
const src = `${process.env.RB_ITEMS}/../..`, { GEAR_NAMES } = await import("./s/engine/gear_names.js"), lang = fs.readFileSync(`${src}/resource_pack/texts/en_US.lang`, "utf8");
for (const [id, n] of Object.entries(GEAR_NAMES)) ok(fs.readdirSync(process.env.RB_ITEMS).some((f) => { const c = fs.readFileSync(`${process.env.RB_ITEMS}/${f}`, "utf8"); return c.includes(`"${id}"`) && (c.includes(JSON.stringify(n)) || lang.includes(`=${n}`)); }), `${id} is called ${n}`);
const blk = JSON.parse(fs.readFileSync(`${src}/behavior_pack/blocks/arcane_table.json`, "utf8"))["minecraft:block"].components["minecraft:block_entity"].container;
ok(blk.slot_count === SLOTS && blk.title === "Arcane Table", "the block has as many slots as the script uses");
const f = `${src}/resource_pack/ui/arcane_table.json`;
if (fs.existsSync(f)) {
  const ui = JSON.parse(fs.readFileSync(f, "utf8")), hook = JSON.parse(fs.readFileSync(`${src}/resource_pack/ui/data_driven_container_screen.json`, "utf8")).screen.modifications[0].value, defs = JSON.parse(fs.readFileSync(`${src}/resource_pack/ui/_ui_defs.json`, "utf8")).ui_defs;
  ok(hook.length === 6 && hook.filter((v) => v.requires.includes("'Arcane Table'")).length === 2 && defs.includes("ui/arcane_table.json"), "the game's chest screen makes way for ours");
  for (const kind of ["tv", "phone"]) { const all = JSON.stringify(ui[kind]); ok([...Array(SLOTS).keys()].every((i) => all.includes(`"collection_index":${i}`)), `${kind}: every slot is drawn`); }
  // a press empties the row's own slot until the script fills it again: nothing but the button may be drawn from it, or the row flashes
  const range5 = [0, 1, 2, 3, 4], walk = (c, slot, see) => { if (Array.isArray(c)) c.forEach((x) => walk(x, slot, see)); else if (c && typeof c === "object") { const i = c.collection_index ?? slot; if (i >= SLOT.rows[0] && i < SLOT.rows[0] + 5 && JSON.stringify(c.bindings ?? "").includes("#hover_text")) see(c); for (const [k, v] of Object.entries(c)) if (k !== "bindings") walk(v, i, see); } };
  for (const kind of ["tv", "phone"]) { let n = 0; walk(ui[kind], undefined, () => n++); ok(n === 0, `${kind}: ${n} things are drawn from a row's own slot`); }
  // the rows' names are written in the screen: the same as the script's
  for (const a of A.ACT) for (const mode of ["ps", "kb"]) { const label = []; walk2(ui, (c) => { if (c.type === "label" && JSON.stringify(c.bindings ?? "").includes(tok(T.act + A.ACT.indexOf(a)))) label.push(c.text); }); ok(label.includes(shown(a, mode)) && label.every((x) => x === shown(a, "ps") || x === shown(a, "kb")), `${a} is called ${shown(a, mode)} (${[...new Set(label)]})`); }
  const all = JSON.stringify(ui); for (const t of new Set([...all.matchAll(/"(textures\/(?:spell_ui|spellbook)[^"]+)"/g)].map((m) => m[1]))) ok(fs.existsSync(`${src}/resource_pack/${t}.png`), `picture ${t}`);
  for (const [k, n] of [["open", T.open], ["hidden", T.hidden], ["none", T.none], ["locked", T.locked], ["more", T.more], ["keys", T.keys], ...[...Array(8).keys()].flatMap((k) => [[`idle ${k}`, T.idle + k], [`sub ${k}`, T.sub + k], ...[0, 1, 2, 3].map((r) => [`main ${r} ${k}`, T.main + 8 * r + k])]), ...range5.flatMap((r) => [[`row ${r} open`, T.view + r], [`row ${r}`, T.on + r]]), ...[0, 1, 2].flatMap((k) => [[`size ${k}`, T.size + k], [`seals ${k}`, T.seals + k]]), ...A.ACT.map((a, i) => [a, T.act + i])]) ok(all.includes(tok(n)), `the screen knows the code for ${k}`);
} else ok(false, "ui/arcane_table.json is missing");
console.log(bad ? `${bad} BAD` : "all passed"); process.exit(bad ? 1 : 0);
