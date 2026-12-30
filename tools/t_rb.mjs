// Runebound phase 1-2 checks in the mock game: classes, resources, weapon rule, triggers, Fighter combo, the table
// rules, the class screen and the HUD. Run: sh run_node.sh t_rb.mjs
import { ItemStack, system } from "@minecraft/server";
import { answers, shown } from "@minecraft/server-ui";
import { mob, world, player, run, log } from "./sim.mjs";
const reg = await import("./s/engine/registry.js");
const C = await import("./s/engine/classes.js");
const G = await import("./s/engine/gear.js");
const { castAction } = await import("./s/engine/cast.js");
const { BOOK_UI } = await import("./s/engine/config.js");
const { st } = await import("./s/engine/state.js");
const B = await import("./s/engine/book_screen.js");
const CS = await import("./s/engine/class_screen.js");
const HUD = await import("./s/engine/hud.js");
await import("./s/engine/hud_source.js").then((m) => m.useSpellBookHud());
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };

ok(reg.all().length === 397, `397 defs load (12 more seals in 0.51.0, 60 runes since 0.22.0, 50 more skills each in 0.26.0, 0.27.0, 0.28.0 and 0.39.0, 26 in 0.44.0, 14 in 0.46.0, 6 in 0.48.0, 19 in 0.55.0), with the 4 found Summoner scrolls of 0.14.0 (${reg.all().length})`);
for (const d of reg.all()) d.level = 1;   // phase 1-2 checks: every skill unlocked (t_lvl.mjs checks the levels)

const z = mob("z", 0, 64, 2.5); const dim = world([z]); const p = player(dim);
const props = {}; p.getDynamicProperty = (k) => props[k]; p.setDynamicProperty = (k, v) => { if (v === undefined) delete props[k]; else props[k] = v; };
p.isSneaking = false; p.isValid = true; p.name = "John"; let pitch = 0; p.getRotation = () => ({ x: pitch, y: 0 });
const inv = Array(36).fill(undefined);
const container = { size: 36, getItem: (i) => inv[i]?.clone(), setItem: (i, s) => { inv[i] = s?.clone(); },
  addItem: (s) => { const j = inv.findIndex((x) => x && x.typeId === s.typeId && x.maxAmount > 1); if (j >= 0) { inv[j].amount += s.amount; return undefined; } const k = inv.findIndex((x) => !x); if (k < 0) return s; inv[k] = s.clone(); return undefined; } };
const eq = { Head: undefined, Chest: undefined, Legs: undefined, Feet: undefined };
const equippable = { getEquipment: (s) => (s === "Mainhand" ? inv[p.selectedSlotIndex]?.clone() : eq[s]?.clone()), setEquipment: (s, it) => { if (s === "Mainhand") inv[p.selectedSlotIndex] = it?.clone(); else eq[s] = it?.clone(); return true; } };
p.selectedSlotIndex = 0;
const health = { currentValue: 20, effectiveMax: 20, setCurrentValue(v) { this.currentValue = v; } };
p.getComponent = (n) => (n === "minecraft:inventory" ? { container } : n === "minecraft:equippable" ? equippable : n === "minecraft:health" ? health : undefined);
let msgs = []; p.onScreenDisplay = { setActionBar: (t) => msgs.push(t), setTitle: (t, o) => { p.lastTitle = t; } };
p.teleport = () => {}; p.applyKnockback = () => {}; p.addEffect = () => {}; p.removeEffect = () => {}; p.applyDamage = () => {}; p.playSound = () => {}; p.sendMessage = (t) => msgs.push(t);
p.isOnGround = true; p.getGameMode = () => "survival"; p.location = { x: 0, y: 64, z: 0 };
globalThis.__players = [p];

// ---- class data
ok(C.classOf(p) === undefined, "no class at first");
ok(C.setClass(p, "fighter") && C.classOf(p) === "fighter", "pick Fighter");
ok(C.resMax(p, "fighter") === 4 && C.getRes(p, "fighter") === 4, "Fighter starts with 4 of 4 actions");
ok(C.READY.length === 10 && C.setClass(p, "necromancer") && C.setClass(p, "fighter") && C.classOf(p) === "fighter", "all ten classes can be picked (0.13.0)");
ok(C.weaponClassOf("minecraft:iron_sword") === "fighter" && C.weaponClassOf("mcrpg:wand_blaze") === "mage" && !C.isClassWeapon("minecraft:iron_pickaxe"), "weapon -> class");
ok(G.actionsOf("hand", "mcrpg:wand").length === 4 && G.actionsOf("hand", "minecraft:iron_sword").length === 3, "wands get Hold, swords don't");
ok(!G.canBind("hand", new ItemStack("minecraft:iron_pickaxe")) && G.canBind("hand", new ItemStack("minecraft:wooden_sword")), "only class weapons take skills");

// ---- Fighter: Lunge on right-click, Cleave on crouch + right-click, Finisher on hit a mob
inv[0] = new ItemStack("minecraft:iron_sword");
const sword = G.gearAt(p, "hand");
sword.data.binds.use[0] = "lunge"; sword.data.binds.use_sneak[0] = "cleave"; sword.data.binds.hit_mob[0] = "finisher";
G.saveGear(p, { part: "hand", typeId: "minecraft:iron_sword" }, sword.data);
castAction(p, "use");
ok(Math.abs(C.getRes(p, "fighter") - 3) < 1e-6, "Lunge spends 1 action");
await run(10);
castAction(p, "use_sneak");
ok(Math.abs(C.getRes(p, "fighter") - 2) < 1e-6, "Cleave right after Lunge costs 1 instead of 2 (chained)");
await run(40);
castAction(p, "use_sneak");
ok(Math.abs(C.getRes(p, "fighter") - 0) < 1e-6, "Cleave alone costs 2");
msgs = []; await run(10); castAction(p, "use");
ok(msgs.some((m) => m.includes("Not enough actions")) && C.getRes(p, "fighter") === 0, "no actions left: refused with a message, no health spent");
C.setRes(p, "fighter", 4);
for (let k = 0; k < 3; k++) { st(p).combo = k + 1; castAction(p, "hit_mob"); await run(10); }
ok(C.getRes(p, "fighter") >= 4 - 1e-6 && st(p).combo === 0, "Finisher fires on the third hit only, then the combo restarts");
pitch = -70; C.setRes(p, "fighter", 4); castAction(p, "use");
ok(C.getRes(p, "fighter") === 4, "looking up steeply: right-click casts nothing (kept for imbue seals)");
pitch = 0;
for (let k = 0; k < 6; k++) C.tickResource(p, []);
ok(C.getRes(p, "fighter") === 4, "actions never go over the max");
C.setRes(p, "fighter", 1); for (let k = 0; k < 3; k++) C.tickResource(p, []);
ok(Math.abs(C.getRes(p, "fighter") - 2) < 1e-6, "one action back every 3 seconds");

// ---- HUD: gold orbs, one per action
C.setRes(p, "fighter", 3);
const hud = HUD.buildHud(p);
ok(hud && hud.title.startsWith("spellhud=") && hud.title.includes("X4") && /^spellhud=A2B2C2D2E2E\*F2F\*#/.test(hud.title) && hud.title.includes("Y3") && !hud.title.includes("Y4"), `Fighter HUD: 4 actions, 3 ready (${hud?.title})`);

// ---- Wrong weapon for the class
inv[1] = new ItemStack("mcrpg:wand"); p.selectedSlotIndex = 1;
const wand = G.gearAt(p, "hand"); wand.data.binds.use[0] = "arcane_bolt"; wand.data.binds.hold[0] = "meteor";
G.saveGear(p, { part: "hand", typeId: "mcrpg:wand" }, wand.data);
msgs = []; await run(10); castAction(p, "use");
ok(msgs.some((m) => m.includes("holds Mage skills")), "a Fighter right-clicking a Mage wand is told to swap class");

// ---- Mage
C.setClass(p, "mage");
ok(C.getRes(p, "mage") === 100 && C.resMax(p, "mage") === 100, "Mage: 100 of 100 mana");
await run(10); castAction(p, "use");
ok(C.getRes(p, "mage") === 93, `Arcane Bolt on a wand costs 7 mana (${C.getRes(p, "mage")})`);
ok(C.getRes(p, "fighter") === 3, "the Fighter's actions are kept while you play Mage");
await run(10); castAction(p, "hold");
ok(C.getRes(p, "mage") === 57, `Meteor on Hold costs 36 (${C.getRes(p, "mage")})`);
props["mcrpg:prog"] = JSON.stringify({ mage: { lvl: 5, xp: 0 }, fighter: { lvl: 10, xp: 0 } });
ok(C.resMax(p, "mage") === 120 && C.resMax(p, "fighter") === 6, "max mana +5 per Mage level, +1 action at Fighter level 5 and 10");
props["mcrpg:prog"] = JSON.stringify({ mage: { lvl: 1, xp: 0 }, fighter: { lvl: 1, xp: 0 } });

// ---- Table rules
const BS = B.__test;
const sNew = BS.newState("table"); sNew.ref = { part: "hand", id: G.gearAt(p, "hand").id, typeId: "mcrpg:wand" }; sNew.view = "use";
for (const [id, n] of [["lunge", 1], ["firebolt", 1], ["meteor", 1], ["empower", 1]]) container.addItem(new ItemStack("mcrpg:" + id, n));
const ed = BS.renderWeapon(p, G.gearAt(p, "hand"), sNew);
const names = ed.cells.filter((c) => c?.text && /mcrpg_|elem\//.test(c.icon ?? "")).map((c) => c.text).join("|");
console.log("   list:", names.replace(/\n/g, " ").slice(0, 200));
ok(names.includes("Firebolt") && names.includes("Empower") && !names.includes("Lunge") && names.includes("Meteor"), "wand Right-click list: Mage scrolls (Meteor too, 0.24.1) and general runes only (no Lunge)");
sNew.view = "hold";
const ed2 = BS.renderWeapon(p, G.gearAt(p, "hand"), sNew);
ok(ed2.cells.some((c) => c?.text?.includes("Meteor")), "Meteor shows on the Hold trigger");
const gearForm = BS.renderWeapon(p, G.gearAt(p, "hand"), { ...BS.newState("table"), ref: sNew.ref, view: "use" });
ok(gearForm.form.t.startsWith(BOOK_UI.flags.wp) && BOOK_UI.wp.triggers.slice(0, 5).every((k) => gearForm.cells[k]?.on) && gearForm.cells.some((c) => c?.text?.startsWith("Hold")), "the wand's screen has 4 trigger buttons, Hold included, and Seals");
// 0.15.0: one press puts a scroll in the next free slot; the cursor stays on that scroll
const sAdd = { ...BS.newState("table"), ref: sNew.ref, view: "use" };
const g0 = G.gearAt(p, "hand").data.binds.use.filter(Boolean).length;
let fw = BS.renderWeapon(p, G.gearAt(p, "hand"), sAdd);
const fbCell = fw.cells.find((c) => c?.key === "b:firebolt");
sAdd.focus = { key: fbCell.key, alt: fbCell.alt }; fbCell.on();
ok(G.gearAt(p, "hand").data.binds.use.filter(Boolean).length === g0 + 1 && G.gearAt(p, "hand").data.binds.use.includes("firebolt"), `one press on Firebolt binds it (${sAdd.msg})`);
fw = BS.renderWeapon(p, G.gearAt(p, "hand"), sAdd);
ok(fw.cells.filter((c) => c.focus).length === 1, "after a press the screen marks exactly one button for the cursor");
const slotCell = fw.cells.find((c) => c?.key?.startsWith("s:") && c.icon?.includes("firebolt"));
slotCell.on();
ok(!G.gearAt(p, "hand").data.binds.use.includes("firebolt"), `pressing the filled slot gives Firebolt back (${sAdd.msg})`);

// ---- Class screen: first start gives the basic scroll
delete props["mcrpg:class"]; delete props["mcrpg:started"]; delete props["mcrpg:prog"];
const before = inv.filter((x) => x?.typeId === "mcrpg:lunge").reduce((t, x) => t + x.amount, 0);
const S = BOOK_UI.cls;
answers.push((f) => { log.first = f; return S.tiles[1]; });   // tap Fighter
answers.push(S.open);                                          // Start as Fighter
await CS.openFirstStart(p);
const after = inv.filter((x) => x?.typeId === "mcrpg:lunge").reduce((t, x) => t + x.amount, 0);
ok(log.first.t.startsWith(BOOK_UI.flags.cls) && log.first.b.length === S.count, "first-start screen uses the class layout with all its buttons");
ok(C.classOf(p) === "fighter" && C.hasStarted(p) && after === before + 1, "Start as Fighter: class set, one Lunge scroll given");
answers.push(S.tiles[0]); answers.push(S.open);
await CS.openClassTable(p);
ok(C.classOf(p) === "mage" && inv.filter((x) => x?.typeId === "mcrpg:arcane_bolt").length === 0, "Class Table swap to Mage gives no extra scroll");

console.log(bad ? `${bad} FAILED` : "all passed");
process.exit(bad ? 1 : 0);
