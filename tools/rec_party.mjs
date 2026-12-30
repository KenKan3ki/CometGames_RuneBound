// 0.42.0, 0.43.0: records the Grimoire with the party switch and the summons' mode for render_jsonui.py.
// Usage: sh run_node.sh rec_party.mjs out.json
import { ItemStack } from "@minecraft/server";
import { writeFileSync } from "fs";
import { world, player } from "./sim.mjs";
const C = await import("./s/engine/classes.js");
const B = (await import("./s/engine/book_screen.js")).__test;
const dim = world([]); const p = player(dim); p.typeId = "minecraft:player";
const props = {}; p.getDynamicProperty = (k) => props[k]; p.setDynamicProperty = (k, v) => { props[k] = v; };
p.isValid = true; p.name = "John"; p.getRotation = () => ({ x: 0, y: 0 });
const inv = Array(36).fill(undefined);
const container = { size: 36, getItem: (i) => inv[i]?.clone(), setItem: (i, s) => { inv[i] = s?.clone(); }, addItem: (s) => { inv[inv.findIndex((x) => !x)] = s.clone(); } };
const equippable = { getEquipment: (s) => (s === "Mainhand" ? inv[0]?.clone() : undefined), setEquipment: () => true };
p.selectedSlotIndex = 0;
p.getComponent = (n) => (n === "minecraft:inventory" ? { container } : n === "minecraft:equippable" ? equippable : n === "minecraft:health" ? { currentValue: 20, effectiveMax: 20 } : undefined);
inv[0] = new ItemStack("mcrpg:summoning_staff");
for (const id of ["summon_wolf", "summon_wisp", "command", "bolster", "stone_golem", "summon_imp", "thorn_guardian"]) container.addItem(new ItemStack("mcrpg:" + id, 1));
C.setClass(p, "summoner");
const key = Object.keys(props).find((k) => String(props[k]).includes('"summoner"')); const prog = C.progressOf(p); prog.summoner.lvl = 6; props[key] = JSON.stringify(prog);
console.log("summoner level", C.levelOf(p, "summoner"));
const forms = [];
const keep = (r) => forms.push({ t: r.form.t, bd: r.form.bd, b: r.form.b, on: r.cells.map((c, i) => (!c.hidden && !c.on ? i : -1)).filter((i) => i >= 0) });
const gs = B.newState("book"); gs.gfilter = "spell"; let r = B.renderGrimoire(p, gs); keep(r);
r.cells.find((c) => c.key === "party").on(); keep(B.renderGrimoire(p, gs));
r = B.renderGrimoire(p, gs); r.cells.find((c) => c.key === "orders").on(); keep(B.renderGrimoire(p, gs));
gs.gsel = "summon_wisp"; keep(B.renderGrimoire(p, gs));
writeFileSync(process.argv[2], JSON.stringify(forms));
console.log("forms", forms.length);
