// 0.23.0: records the stats screen, and the screens that open it, for render_jsonui.py.
// Usage: sh run_node.sh rec_stats.mjs out.json      Forms: 0 a level 7 Mage, 1 its skills, 2 a Vanguard looked at by that Mage,
// 3 a Necromancer held at the Trial gate, 4 the Mage's skills page 2, 5 with side skills (made up), 6 Grimoire, 7 Class Table
import { ItemStack } from "@minecraft/server";
import { writeFileSync } from "fs";
import { world, player } from "./sim.mjs";
const C = await import("./s/engine/classes.js");
const G = await import("./s/engine/gear.js");
const B = (await import("./s/engine/book_screen.js")).__test;
const CS = (await import("./s/engine/class_screen.js")).__test;
const { renderStats } = await import("./s/engine/stats_screen.js");
const { SIDE_SKILLS } = await import("./s/engine/stats.js");
const p = player(world([])); p.typeId = "minecraft:player";
const props = {}; p.getDynamicProperty = (k) => props[k]; p.setDynamicProperty = (k, v) => { props[k] = v; };
p.isValid = true; p.name = "John"; p.getRotation = () => ({ x: 0, y: 0 });
const inv = Array(36).fill(undefined), eq = {};
const container = { size: 36, getItem: (i) => inv[i]?.clone(), setItem: (i, s) => { inv[i] = s?.clone(); }, addItem: (s) => { inv[inv.findIndex((x) => !x)] = s.clone(); } };
const equippable = { getEquipment: (s) => (s === "Mainhand" ? inv[0] : eq[s])?.clone(), setEquipment: (s, it) => { if (s === "Mainhand") inv[0] = it; else eq[s] = it; return true; } };
p.selectedSlotIndex = 0;
p.getComponent = (n) => (n === "minecraft:inventory" ? { container } : n === "minecraft:equippable" ? equippable : n === "minecraft:health" ? { currentValue: 17, effectiveMax: 20 } : undefined);
inv[0] = new ItemStack("mcrpg:star_staff");
for (const [slot, k] of [["Head", "helmet"], ["Chest", "chestplate"]]) eq[slot] = new ItemStack(`mcrpg:runecaster_${k}`);
for (const id of ["firebolt", "frost_nova", "arcane_bolt", "empower", "fire_seal"]) container.addItem(new ItemStack("mcrpg:" + id, 1));
C.setClass(p, "mage");
const g = G.gearAt(p, "hand"); g.data.binds.use[0] = "firebolt"; g.data.seals[0] = "fire_seal"; G.saveGear(p, { part: "hand", typeId: "mcrpg:star_staff" }, g.data);
props["mcrpg:prog"] = JSON.stringify({ mage: { lvl: 7, xp: 240 }, fighter: { lvl: 4, xp: 100 }, vanguard: { lvl: 3, xp: 20 }, ranger: { lvl: 2, xp: 60 }, necromancer: { lvl: 10, xp: 600 } });
C.setRes(p, "mage", 96);
const forms = [], keep = (r) => forms.push({ t: r.form.t, bd: r.form.bd, b: r.form.b, on: r.cells.map((c, i) => (!c.hidden && !c.on ? i : -1)).filter((i) => i >= 0) });
const stats = (o) => keep(renderStats(p, { ...B.newState("book"), view: "stats", sback: "grimoire", ...o }));
stats({}); stats({ stab: "skills" }); stats({ scls: "vanguard" });
C.setClass(p, "necromancer"); inv[1] = inv[0]; inv[0] = new ItemStack("mcrpg:wardens_rib"); stats({}); inv[0] = inv[1]; C.setClass(p, "mage");
stats({ stab: "skills", scls: "summoner", spage: 1 });
SIDE_SKILLS.push({ id: "a", name: "Farming", icon: "textures/items/iron_hoe", level: () => 3, share: () => 0.4 }, { id: "b", name: "Mining", icon: "textures/items/iron_pickaxe", level: () => 6, share: () => 0.8 });
stats({ stab: "side" }); SIDE_SKILLS.length = 0;
keep(B.renderGrimoire(p, B.newState("book"))); keep(CS.render(p, { pick: "mage", msg: "" }, false));
writeFileSync(process.argv[2], JSON.stringify(forms, null, 1));
console.log("forms", forms.length);
