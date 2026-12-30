// 0.24.1: records every Grimoire page (each scroll, rune and seal, every part of its text) for render_jsonui.py, and says how many
// parts each has. Usage: sh run_node.sh rec_pages.mjs out.json [id...]      (no ids: all of them)
import { writeFileSync } from "fs";
import { world, player } from "./sim.mjs";
const C = await import("./s/engine/classes.js"), { all } = await import("./s/engine/registry.js");
const B = (await import("./s/engine/book_screen.js")).__test, { BOOK_UI: U } = await import("./s/engine/config.js");
const p = player(world([])); p.typeId = "minecraft:player"; p.name = "John"; p.isValid = true;
const props = {}; p.getDynamicProperty = (k) => props[k]; p.setDynamicProperty = (k, v) => { props[k] = v; };
p.getComponent = (n) => (n === "minecraft:inventory" ? { container: { size: 0, getItem() {} } } : n === "minecraft:equippable" ? { getEquipment() {} } : undefined);
C.setClass(p, "mage");
props["mcrpg:found"] = props["mcrpg:seen"] = JSON.stringify(all().map((d) => d.id));
const [, , out, ...ids] = process.argv, forms = [], names = [], parts = {};
for (const d of ids.length ? ids.map((i) => all().find((x) => x.id === i)) : all()) {
  const st = B.newState("book"); Object.assign(st, { gsel: d.id, gfilter: d.type, focus: { key: `g:${d.id}` } });
  let r = B.renderGrimoire(p, st), n = 0;
  for (;;) {
    forms.push({ t: r.form.t, bd: r.form.bd, b: r.form.b, on: r.cells.map((c, i) => (!c.hidden && !c.on ? i : -1)).filter((i) => i >= 0) }); names.push(`${d.id}_${++n}`);
    const turn = r.cells[U.grim.turn]; if (turn.hidden) break;
    turn.on(); if (!st.dpage) break; r = B.renderGrimoire(p, st);
  }
  parts[n] = (parts[n] ?? 0) + 1;
}
writeFileSync(out, JSON.stringify(forms)); writeFileSync(out + ".names", names.map((n, i) => `${n}=${i}`).join(" "));
console.log(`${forms.length} pictures; entries by number of parts: ${JSON.stringify(parts)}`);
