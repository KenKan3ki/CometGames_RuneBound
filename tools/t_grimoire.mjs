// 0.24.1: every Grimoire page says at least what the item's lore says, from the same numbers, and everything fits.
// Run: sh run_node.sh t_grimoire.mjs
import { world, player } from "./sim.mjs";
const C = await import("./s/engine/classes.js"), { all, get } = await import("./s/engine/registry.js"), F = await import("./s/engine/facts.js"), P = await import("./s/engine/page_text.js");
const B = (await import("./s/engine/book_screen.js")).__test, { BOOK_UI: U } = await import("./s/engine/config.js"), { itemLore } = await import("./s/engine/lore.js"), { MINIONS } = await import("./s/engine/summons.js");
const { atLevel, shownLevel } = await import("./s/engine/growth_text.js"), at = (d, n = 1) => atLevel(d, shownLevel(d, n));   // a page and its lore show the damage at a level
const G = U.grim; let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
/** ok() once for a whole list: `wrong` names what's wrong. */
const none = (wrong, m) => ok(!wrong.length, wrong.length ? `${m}: ${wrong.join("; ")}` : m);
const p = player(world([])); p.typeId = "minecraft:player"; p.isValid = true; const props = {}; p.getDynamicProperty = (k) => props[k]; p.setDynamicProperty = (k, v) => { props[k] = v; };
p.getComponent = (n) => (n === "minecraft:inventory" ? { container: { size: 0, getItem() {} } } : n === "minecraft:equippable" ? { getEquipment() {} } : undefined);
C.setClass(p, "mage"); props["mcrpg:found"] = props["mcrpg:seen"] = JSON.stringify(all().map((d) => d.id));
const plain = (t) => t.replace(/§./g, "");
/** Every part of a page: { cards, parts: [lines], title, form } */
function open(id) {
  const st = B.newState(); Object.assign(st, { gsel: id, gfilter: "all" }); const parts = [];
  let r = B.renderGrimoire(p, st); const first = r;
  for (let k = 0; k < 9; k++) { parts.push(r.form.bd.split("\n")); const turn = r.cells[G.turn]; if (turn.hidden) break; turn.on(); if (!st.dpage) break; r = B.renderGrimoire(p, st); }
  const cards = [...G.stats, ...G.stats2].filter((k) => !first.cells[k].hidden).map((k) => plain(first.cells[k].text).split("\n"));
  return { cards, parts, title: first.form.t, head: plain(first.cells[G.detail].text).split("\n"), text: plain(parts.flat().join(" ")).replace(/ +/g, " ") };
}
const pages = Object.fromEntries(all().map((d) => [d.id, open(d.id)])), spells = all().filter((d) => d.type === "spell");
// ---- the lore's facts are all on the page
const shows = (pg, f) => (f.cards ? f.cards.every((c) => pg.cards.some(([v, cap]) => v === c.value && cap === c.caption)) : pg.text.includes(`${f.label}: ${f.value}`));
none(all().flatMap((d) => F.factsOf(at(d)).filter((f) => !f.skipPage && !shows(pages[d.id], f)).map((f) => `${d.id} ${f.label}`)), `${all().length} pages show every fact their lore has`);
none(spells.filter((d) => !pages[d.id].text.includes(`Needs ${C.CLASS[d.cls ?? C.classOf(p)].name} level ${d.level ?? 1}`)).map((d) => d.id), "every skill's page names its class and level");
none(all().filter((d) => !pages[d.id].text.includes(F.aboutText(d))).map((d) => d.id), "and has the whole description");
none(spells.filter((d) => !pages[d.id].text.includes(at(d).tools[d.only ?? "other"].text)).map((d) => d.id), "and the whole explanation with its numbers");
none(all().filter((d) => { const lore = plain(itemLore(`mcrpg:${d.id}`).join(" ")); return !F.factsOf(d).filter((f) => !f.skipLore).every((f) => lore.includes(`${f.label}: `)); }).map((d) => d.id), "the lore is made from the same facts");
ok(pages.clean_cut.text.includes("Cost: actions return 30% slower") && !pages.clean_cut.text.includes("of the skill's cost"), "a Fighter rune's cost is told in time, as in its lore");
// ---- the numbers
none(spells.filter((d) => !d.stats?.length).map((d) => d.id), "every skill has its numbers in its file");
const said = (text, { value }) => { const n = value.replace(/^\+/, "").split(" ")[0]; return n === "0.5" ? /half a heart/.test(text) : new RegExp(`(^|[^\\d.])${n.replace(".", "\\.")}(?![\\d]|\\.\\d)`).test(text); };
const WORDS = { volley: "Five" };
none(spells.flatMap((d) => (d.stats ?? []).filter((s) => !said(d.tools[d.only ?? "other"].text, s) && !(WORDS[d.id] && d.tools[d.only ?? "other"].text.startsWith(WORDS[d.id])) ).map((s) => `${d.id} ${s.value} ${s.caption}`)), "each is in the explanation too");
none(spells.filter((d) => d.minion && !(d.cost === MINIONS[d.minion].bound && d.tools[d.only ?? "other"].text.includes(`The ${d.cost} mana it costs stays locked`))).map((d) => d.id), "a minion costs the mana it locks, and says that number");
none(spells.filter((d) => /mana stays locked/.test(d.tools[d.only ?? "other"].text) && !MINIONS[d.minion]).map((d) => d.id), "and every skill that locks mana says so");
none(spells.filter((d) => d.song && !d.tools[d.only ?? "other"].text.includes(`costs ${d.song.start} Inspiration, then it uses ${d.song.drain} `)).map((d) => d.id), "a song's cost is the engine's");
// ---- it fits: 240 units high is the smallest usual screen
const CARD_ROOM = 53, ROWS = [16, 13, 10], over = [];
for (const [id, pg] of Object.entries(pages)) {
  if (pg.cards.length > 6) over.push(`${id}: ${pg.cards.length} cards`);
  // the drop on a mana card is narrower than the other pictures, and nothing is beside the caption
  for (const { icon, value, caption } of [1, 50].flatMap((n) => F.cardsOf(at(get(id), n)))) { if (P.widthOf(value) > CARD_ROOM + (icon === "mana" ? 3 : 0)) over.push(`${id} card "${value}" ${P.widthOf(value)}`); if (P.widthOf(caption) > CARD_ROOM + 4) over.push(`${id} card "${caption}" ${P.widthOf(caption)}`); }
  const rows = Math.ceil(pg.cards.length / 3), want = [undefined, U.flags.cards1, U.flags.cards2][rows];
  if (want ? !pg.title.includes(want) : pg.title.includes(U.flags.cards1) || pg.title.includes(U.flags.cards2)) over.push(`${id}: title mark`);
  for (const part of pg.parts) { const n = part.reduce((k, l) => k + P.linesOf(l), 0); if (n > ROWS[rows]) over.push(`${id}: ${n} lines of ${ROWS[rows]}`); if (part[0] === "" || part[part.length - 1] === "") over.push(`${id}: empty line at an end`); }
}
none(over, "cards and text fit on every page");
const count = Object.values(pages).reduce((m, x) => { m[x.parts.length] = (m[x.parts.length] ?? 0) + 1; return m; }, {}); console.log("   pages by parts:", JSON.stringify(count));
ok(Object.values(pages).every((x) => x.parts.length <= 4), `no page has more than 4 parts (what a scroll is like as a sub makes the longest ones 4) ${Object.entries(pages).filter(([, x]) => x.parts.length > 4).map(([id, x]) => `${id} ${x.parts.length}`).join(", ")}`);
// ---- turning, and what isn't found yet
const st = B.newState(); Object.assign(st, { gsel: "meteor", gfilter: "all" }); let r = B.renderGrimoire(p, st);
const key = r.cells[G.turn].key; st.focus = { key }; r.cells[G.turn].on(); r = B.renderGrimoire(p, st);
ok(r.cells[G.turn].focus && plain(r.cells[G.turn].text).startsWith("Page 2 of"), "the page button keeps the cursor");
for (let k = pages.meteor.parts.length; k > 1; k--) { r.cells[G.turn].on(); r = B.renderGrimoire(p, st); } ok(plain(r.cells[G.turn].text).startsWith("Page 1 of"), "and goes round");
st.dpage = 1; st.gsel = "firebolt"; r = B.renderGrimoire(p, st); ok(r.cells[G.turn].hidden || plain(r.cells[G.turn].text).startsWith("Page 1"), "another entry starts at its first part");
props["mcrpg:found"] = "[]"; props["mcrpg:learned"] = "[]"; (await import("./s/skills/learn.js")).forgetLearned(p.id); r = B.renderGrimoire(p, Object.assign(B.newState(), { gsel: "meteor", gfilter: "all" }));
ok([...G.stats, ...G.stats2, G.turn].every((k) => r.cells[k].hidden) && !r.form.bd.includes("meteor"), "a page you haven't found gives nothing away");
ok(r.cells.length === G.count && r.form.b.length === G.count, "one button per cell of the layout");
const long = P.paginate(["word ".repeat(200) + "end."], 5); ok(long.length === 1, "a sentence longer than a page doesn't hang");
console.log(bad ? `${bad} FAILED` : "all passed"); process.exit(bad ? 1 : 0);
