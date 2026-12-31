// 0.70.0: records the Class Table with "How to play", the Grimoire's list and every class's page (each part) for render_jsonui.py.
// Usage: sh run_node.sh rec_guide.mjs out.json      (names and places go to out.json.names)
import { writeFileSync } from "fs";
import { world, player } from "./sim.mjs";
const C = await import("./s/engine/classes.js"), { BOOK_UI: U } = await import("./s/engine/config.js"), { classPageId } = await import("./s/engine/grimoire_screen.js");
const B = (await import("./s/engine/book_screen.js")).__test, CS = (await import("./s/engine/class_screen.js")).__test;
const p = player(world([])); p.typeId = "minecraft:player"; p.name = "John"; p.isValid = true;
const props = {}; p.getDynamicProperty = (k) => props[k]; p.setDynamicProperty = (k, v) => { props[k] = v; };
p.getComponent = (n) => (n === "minecraft:inventory" ? { container: { size: 0, getItem() {} } } : n === "minecraft:equippable" ? { getEquipment() {} } : undefined);
const forms = [], names = [];
const keep = (name, r) => { forms.push({ t: r.form.t, bd: r.form.bd, b: r.form.b, on: r.cells.map((c, i) => (!c.hidden && !c.on ? i : -1)).filter((i) => i >= 0) }); names.push(name); };
for (const c of C.READY) keep(`first_${c.id}`, CS.render(p, { pick: c.id }, true));
C.setClass(p, "necromancer");
keep("table_rogue", CS.render(p, { pick: "rogue" }, false)); keep("table_necromancer", CS.render(p, { pick: "necromancer" }, false));
keep("list", B.renderGrimoire(p, B.newState()));
for (const c of C.READY) {
  const st = Object.assign(B.newState(), { gfilter: "class", gsel: classPageId(c.id), focus: { key: `g:${classPageId(c.id)}` } });
  for (let n = 1; n < 9; n++) { const r = B.renderGrimoire(p, st); keep(`${c.id}_${n}`, r); const turn = r.cells[U.grim.turn]; if (turn.hidden) break; turn.on(); if (!st.dpage) break; }
}
keep("from_table", B.renderGrimoire(p, Object.assign(B.newState(), { gfilter: "class", gsel: classPageId("rogue"), gfrom: "caller" })));
writeFileSync(process.argv[2], JSON.stringify(forms)); writeFileSync(process.argv[2] + ".names", names.map((n, i) => `${n}=${i}`).join(" ")); console.log(forms.length, "pictures");
