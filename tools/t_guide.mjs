// 0.70.0: how to play each class, in the Grimoire and from the Class Table. Run: sh run_node.sh t_guide.mjs
import { world, player } from "./sim.mjs";
const C = await import("./s/engine/classes.js"), { guideOf } = await import("./s/engine/class_guide.js"), { all } = await import("./s/engine/registry.js"), P = await import("./s/engine/page_text.js");
const B = (await import("./s/engine/book_screen.js")).__test, CS = (await import("./s/engine/class_screen.js")).__test, { BOOK_UI: U } = await import("./s/engine/config.js"), { classPageId } = await import("./s/engine/grimoire_screen.js");
const G = U.grim, S = U.cls; let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
const none = (wrong, m) => ok(!wrong.length, wrong.length ? `${m}: ${wrong.join("; ")}` : m);
const p = player(world([])); p.typeId = "minecraft:player"; p.isValid = true; const props = {}, said = []; p.getDynamicProperty = (k) => props[k]; p.setDynamicProperty = (k, v) => { props[k] = v; }; p.sendMessage = (t) => said.push(t);
p.getComponent = (n) => (n === "minecraft:inventory" ? { container: { size: 36, getItem() {}, addItem() {} } } : n === "minecraft:equippable" ? { getEquipment() {} } : undefined);
const plain = (t) => t.replace(/§./g, "");
/** Every part of a class's page, as the Class Table opens it. */
function open(id) {
  const st = Object.assign(B.newState(), { gfilter: "class", gsel: classPageId(id), gfrom: "caller" }), parts = []; let r = B.renderGrimoire(p, st); const first = r;
  for (let k = 0; k < 9; k++) { parts.push(r.form.bd.split("\n")); const turn = r.cells[G.turn]; if (turn.hidden) break; turn.on(); if (!st.dpage) break; r = B.renderGrimoire(p, st); }
  return { first, parts, text: plain(parts.flat().join(" ")).replace(/ +/g, " ") };
}
const pages = Object.fromEntries(C.READY.map((c) => [c.id, open(c.id)]));   // before any class is picked: a new player reads them too
none(C.READY.filter((c) => { const pg = pages[c.id]; return !guideOf(c.id).every((l) => pg.text.includes(plain(l))); }).map((c) => c.id), "all ten pages show their whole text");
none(C.READY.filter((c) => !plain(guideOf(c.id).join(" ")).includes(`${C.resOf(c.id).name}:`)).map((c) => c.id), "each explains its bar by the name on the Class Table");
none(C.READY.filter((c) => pages[c.id].parts.length > 3 || pages[c.id].parts.some((x) => x.reduce((k, l) => k + P.linesOf(l), 0) > 16)).map((c) => `${c.id} ${pages[c.id].parts.length}`), "each fits, on three parts at most");
console.log("   parts:", C.READY.map((c) => `${c.id} ${pages[c.id].parts.length}`).join(", "));
none(C.READY.filter((c) => /right-click|undefined|NaN|\d\.\d{2}/i.test(pages[c.id].text)).map((c) => c.id), "no \"right-click\" (he plays on a controller and a phone) and no broken number");
none(C.READY.filter((c) => P.widthOf(c.short) > 230).map((c) => `${c.id} ${P.widthOf(c.short)}`), "the one-liners fit their row");
// the Rogue's finishers are the skills that spend points, and the numbers its page gives are Eviscerate's
const fin = all().filter((d) => d.type === "spell" && d.does?.includes("finisher"));
ok(fin.length === 6 && fin.every((d) => pages.rogue.text.includes(d.name)), `the Rogue's page names every finisher (${fin.map((d) => d.name).join(", ")})`);
ok(/1 heart, plus 1\.5 hearts for each combo point \(8\.5 hearts with 5/.test(fin.find((d) => d.id === "eviscerate").tools.dagger.text), "Eviscerate still deals what the page says");
// the Class Table
let st = { pick: "rogue" }, r = CS.render(p, st, true);
ok(/How to play a Rogue/.test(r.cells[S.guide].text) && r.cells[S.guide].on() === "guide", "a new player finds \"How to play\" before picking");
ok(r.cells.length === S.count && r.form.b.length === S.count && pages.rogue.first.cells.length === G.count && pages.rogue.first.form.b.length === G.count, "one button per cell of both layouts");
ok(pages.rogue.first.cells[G.back].on() === "back" && pages.rogue.first.cells[G.toList].hidden, "Back leads to the Class Table");
// the Grimoire
C.setClass(p, "bard"); const gs = B.newState(); r = B.renderGrimoire(p, gs); r.cells[G.classes].on(); r = B.renderGrimoire(p, gs);
ok(plain(r.cells[G.detail].text).startsWith("Bard") && r.cells.filter((c) => c.key?.startsWith("g:@class:")).length === 10, "\"Classes\" opens your own class's page, with all ten beside it");
r.cells[G.tiles[5]].on(); r = B.renderGrimoire(p, gs); ok(plain(r.cells[G.detail].text).startsWith("Rogue"), "a press shows another class");
r.cells[G.toList].on(); r = B.renderGrimoire(p, gs); ok(!r.cells[G.classes].hidden && !r.cells[G.cats[0]].hidden, "All pages goes back to the list"); r.cells[G.cats[1]].on(); r = B.renderGrimoire(p, gs); ok(/Scrolls/.test(r.cells[G.info].text), "and the scrolls are there as before");
// Party
CS.choose(p, "cleric"); const told = said.filter((t) => /Party/.test(t)).length; CS.choose(p, "mage"); ok(told === 1 && said.filter((t) => /Party/.test(t)).length === 1, "a new Cleric hears about Party, a Mage doesn't");
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
