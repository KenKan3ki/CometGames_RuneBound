// Records the custom screens' form data (title, body, buttons) for render_jsonui.py: the Arcane Table's first screen,
// a wand's page, its Right-click editor, the Grimoire and the class screen. Usage: sh run_node.sh rec_forms.mjs out.json
import { ItemStack } from "@minecraft/server";
import { shown } from "@minecraft/server-ui";
import { writeFileSync } from "fs";
import { world, player } from "./sim.mjs";
const C = await import("./s/engine/classes.js");
const G = await import("./s/engine/gear.js");
const B = (await import("./s/engine/book_screen.js")).__test;
const CS = (await import("./s/engine/class_screen.js")).__test;
const dim = world([]); const p = player(dim); p.typeId = "minecraft:player";
const props = {}; p.getDynamicProperty = (k) => props[k]; p.setDynamicProperty = (k, v) => { props[k] = v; };
p.isValid = true; p.name = "John"; p.getRotation = () => ({ x: 0, y: 0 });
const inv = Array(36).fill(undefined);
const container = { size: 36, getItem: (i) => inv[i]?.clone(), setItem: (i, s) => { inv[i] = s?.clone(); }, addItem: (s) => { inv[inv.findIndex((x) => !x)] = s.clone(); } };
const eq = { Head: new ItemStack("minecraft:iron_helmet") };
const equippable = { getEquipment: (s) => (s === "Mainhand" ? inv[0]?.clone() : eq[s]?.clone()), setEquipment: (s, it) => { if (s === "Mainhand") inv[0] = it?.clone(); else eq[s] = it?.clone(); return true; } };
p.selectedSlotIndex = 0;
p.getComponent = (n) => (n === "minecraft:inventory" ? { container } : n === "minecraft:equippable" ? equippable : n === "minecraft:health" ? { currentValue: 20, effectiveMax: 20 } : undefined);
inv[0] = new ItemStack("mcrpg:wand");
for (const id of ["firebolt", "frost_nova", "blink", "empower", "widen", "fire_seal"]) container.addItem(new ItemStack("mcrpg:" + id, 1));
C.setClass(p, "mage");
const g = G.gearAt(p, "hand"); g.data.binds.use = ["arcane_bolt", "firebolt", null, null]; g.data.binds.hold[0] = "meteor"; g.data.seals[0] = "fire_seal";
G.saveGear(p, { part: "hand", typeId: "mcrpg:wand" }, g.data);
const forms = [];
const keep = (r) => forms.push({ t: r.form.t, bd: r.form.bd, b: r.form.b, on: r.cells.map((c, i) => (!c.hidden && !c.on ? i : -1)).filter((i) => i >= 0) });
const s = B.newState("table"); s.view = "stand"; keep(B.renderStand(p, s));
s.ref = { part: "hand", id: G.gearAt(p, "hand").id, typeId: "mcrpg:wand" }; s.view = "book"; keep(B.renderWeapon(p, G.gearAt(p, "hand"), s));
s.view = "use"; keep(B.renderWeapon(p, G.gearAt(p, "hand"), s));
const gs = B.newState("book"); keep(B.renderGrimoire(p, gs));
// 0.15.0 extra states: the Grimoire on a scroll's page, the wand's Seals, the cursor on a bag scroll
const gs2 = B.newState("table"); gs2.view = "grimoire"; gs2.gfilter = "spell"; gs2.gsel = "firebolt"; gs2.focus = { key: "g:firebolt" }; keep(B.renderGrimoire(p, gs2));
s.view = "seals"; s.focus = null; keep(B.renderWeapon(p, G.gearAt(p, "hand"), s));
s.view = "use"; s.focus = { key: "b:frost_nova" }; keep(B.renderWeapon(p, G.gearAt(p, "hand"), s));
keep(CS.render(p, { pick: "mage", msg: "" }, false));
keep(CS.render(p, { pick: "barbarian", msg: "" }, false));
keep(CS.render(p, { pick: "vanguard", msg: "" }, false));
keep(CS.render(p, { pick: "rogue", msg: "" }, false));
keep(CS.render(p, { pick: "ranger", msg: "" }, false));
// phase 5: a Ranger's bow at the Arcane Table (its three triggers)
C.setClass(p, "ranger"); inv[0] = new ItemStack("minecraft:bow");
const gb = G.gearAt(p, "hand"); gb.data.binds.draw = ["power_shot", "volley", null, null]; gb.data.binds.arrow_hit[0] = "snare_trap";
G.saveGear(p, { part: "hand", typeId: "minecraft:bow" }, gb.data);
const sb = B.newState("table"); sb.ref = { part: "hand", id: G.gearAt(p, "hand").id, typeId: "minecraft:bow" }; sb.view = "book";
keep(B.renderWeapon(p, G.gearAt(p, "hand"), sb));
// phase 5: the Cleric on the Class Table's second page, and a sceptre at the Arcane Table
keep(CS.render(p, { pick: "cleric", msg: "" }, false));
C.setClass(p, "cleric"); inv[0] = new ItemStack("mcrpg:sceptre");
const gc = G.gearAt(p, "hand"); gc.data.binds.use = ["smite", "mend", null, null]; gc.data.binds.use_sneak[0] = "aegis"; gc.data.binds.hold[0] = "divine_light";
G.saveGear(p, { part: "hand", typeId: "mcrpg:sceptre" }, gc.data);
const sc = B.newState("table"); sc.ref = { part: "hand", id: G.gearAt(p, "hand").id, typeId: "mcrpg:sceptre" }; sc.view = "book";
keep(B.renderWeapon(p, G.gearAt(p, "hand"), sc));
// 0.11.0: the Bard on the Class Table, and a guitar at the Arcane Table
keep(CS.render(p, { pick: "bard", msg: "" }, false));
C.setClass(p, "bard"); inv[0] = new ItemStack("mcrpg:guitar");
const gg = G.gearAt(p, "hand"); gg.data.binds.use = ["song_of_valor", null, null, null]; gg.data.binds.use_sneak[0] = "song_of_haste"; gg.data.binds.hit_mob[0] = "discord"; gg.data.binds.hold[0] = "finale";
G.saveGear(p, { part: "hand", typeId: "mcrpg:guitar" }, gg.data);
const sg = B.newState("table"); sg.ref = { part: "hand", id: G.gearAt(p, "hand").id, typeId: "mcrpg:guitar" }; sg.view = "book";
keep(B.renderWeapon(p, G.gearAt(p, "hand"), sg));
// 0.12.0: the Summoner on the Class Table, and a staff at the Arcane Table
keep(CS.render(p, { pick: "summoner", msg: "" }, false));
C.setClass(p, "summoner"); inv[0] = new ItemStack("mcrpg:summoning_staff");
const gst = G.gearAt(p, "hand"); gst.data.binds.use = ["summon_wolf", "summon_wisp", null, null]; gst.data.binds.use_sneak[0] = "command"; gst.data.binds.hit_mob[0] = "bolster"; gst.data.binds.hold[0] = "stone_golem";
G.saveGear(p, { part: "hand", typeId: "mcrpg:summoning_staff" }, gst.data);
const ss = B.newState("table"); ss.ref = { part: "hand", id: G.gearAt(p, "hand").id, typeId: "mcrpg:summoning_staff" }; ss.view = "book";
keep(B.renderWeapon(p, G.gearAt(p, "hand"), ss));
// 0.13.0: the Necromancer on the Class Table, and the scythe at the Arcane Table
keep(CS.render(p, { pick: "necromancer", msg: "" }, false));
C.setClass(p, "necromancer"); inv[0] = new ItemStack("mcrpg:scythe");
const gn = G.gearAt(p, "hand"); gn.data.binds.use = ["soul_siphon", "raise_dead", null, null]; gn.data.binds.use_sneak[0] = "bone_spear"; gn.data.binds.hit_mob[0] = "curse"; gn.data.binds.hold[0] = "army_dead";
G.saveGear(p, { part: "hand", typeId: "mcrpg:scythe" }, gn.data);
const sn = B.newState("table"); sn.ref = { part: "hand", id: G.gearAt(p, "hand").id, typeId: "mcrpg:scythe" }; sn.view = "book";
keep(B.renderWeapon(p, G.gearAt(p, "hand"), sn));
console.log("forms", forms.length);
writeFileSync(process.argv[2], JSON.stringify(forms, null, 1));
console.log("forms:", forms.length);
