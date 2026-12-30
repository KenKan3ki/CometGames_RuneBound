// 0.23.0 checks: the stats screen's ways in and out, its tabs, and that its numbers match the game's. Run: sh run_node.sh t_stats.mjs
import { ItemStack, system } from "@minecraft/server";
import { answers, shown } from "@minecraft/server-ui";
import { world, player } from "./sim.mjs";
const C = await import("./s/engine/classes.js");
const B = await import("./s/engine/book_screen.js");
const CS = await import("./s/engine/class_screen.js");
const S = await import("./s/engine/stats.js");
const { renderStats } = await import("./s/engine/stats_screen.js");
const { BOOK_UI: U } = await import("./s/engine/config.js");
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } else console.log("ok  ", m); };
const p = player(world([])); p.typeId = "minecraft:player"; const props = { "mcrpg:started": true }; p.getDynamicProperty = (k) => props[k]; p.setDynamicProperty = (k, v) => { props[k] = v; };
p.isValid = true; p.playSound = () => {}; const inv = Array(36).fill(undefined), eq = {}; const container = { size: 36, getItem: (i) => inv[i]?.clone(), setItem: (i, s) => { inv[i] = s; }, addItem: () => {} };
p.selectedSlotIndex = 0; const equippable = { getEquipment: (s) => (s === "Mainhand" ? inv[0] : eq[s])?.clone(), setEquipment: () => true };
p.getComponent = (n) => (n === "minecraft:inventory" ? { container } : n === "minecraft:equippable" ? equippable : n === "minecraft:health" ? { currentValue: 15, effectiveMax: 28 } : undefined);
C.setClass(p, "vanguard"); props["mcrpg:prog"] = JSON.stringify({ vanguard: { lvl: 5, xp: 0 }, mage: { lvl: 3, xp: 0 } });
/** Play a visit: each step is a cell key or index looked up on the form that's open; the last one closes. */
const st0 = () => ({ ...B.__test.newState("book"), view: "stats" });
const get = (st) => renderStats(p, st);
let st = st0(), r = get(st);
const text = (r2, k) => r2.cells[k].text?.replace(/§./g, "");
ok(r.form.t.startsWith(U.flags.stats) && r.cells.length === U.stats.count && r.form.b.length === U.stats.count, "one button per cell of the layout");
ok(text(r, U.stats.detail).startsWith("Vanguard\nLevel 5") && text(r, U.stats.small[0]) === "Hearts\n7.5 of 14", "opens on your class, with the Vanguard's extra hearts");
ok(r.cells.filter((c) => c.focus).length === 1 && r.cells[U.stats.tiles[2]].focus, "the cursor starts on your class");
ok(r.cells[U.stats.back].hidden, "no Back when there's nowhere to go back to");
ok(U.stats.tabs2.every((k) => r.cells[k].on) && U.stats.tabs3.every((k) => r.cells[k].hidden), "two tabs while there are no side skills");
r.cells[U.stats.tiles[0]].on(); r = get(st);
ok(text(r, U.stats.detail).startsWith("Mage\nLevel 3") && text(r, U.stats.small[0]) === "Mana\nmax 110" && C.classOf(p) === "vanguard", "a press on Mage shows the Mage (max 110 at level 3) and doesn't change your class");
r.cells[U.stats.tabs2[1]].on(); r = get(st);
const rows = U.stats.list.filter((k) => !r.cells[k].hidden).map((k) => text(r, k));
ok(rows.length === 6 && rows[0].startsWith("Arcane Bolt\nLevel 1 · 8 mana") && rows[3].startsWith("Mana Leech") && rows[4].includes("Needs level 4") && !r.cells[U.stats.next].hidden, `the Mage's skills in level order: ${rows.map((t) => t.split("\n")[0])}`);
r.cells[U.stats.list[1]].on(); ok(st.view === "grimoire" && st.gsel === "firebolt", "a press on Firebolt opens its Grimoire page");
let gr = B.__test.renderGrimoire(p, st); gr.cells[U.grim.back].on(); r = get(st);
ok(st.view === "stats" && st.stab === "skills" && r.cells[U.stats.list[1]].focus, "Back returns to the skills list, on Firebolt");
st.scls = "summoner"; r = get(st); ok(!r.cells[U.stats.next].hidden, "14 Summoner skills: three pages"); r.cells[U.stats.next].on(); r = get(st);
ok(U.stats.list.filter((k) => !r.cells[k].hidden).length === 6, "six on the second page");
for (const c of C.READY) for (const active of [true, false]) { C.setClass(p, active ? c.id : c.id === "mage" ? "bard" : "mage"); const x = get({ ...st0(), scls: c.id });
  if (x.cells.some((q) => /undefined|NaN|null/.test(q.text ?? ""))) ok(false, `${c.id}: broken text`); }
ok(true, "all ten classes draw, played or not");
C.setClass(p, "mage"); inv[0] = new ItemStack("mcrpg:staff_archmage");
ok(S.shortStats(p, "mage").find((x) => x.name === "Skill damage").value === "+25%", "the Archmage Staff's +25% skill damage shows");
S.SIDE_SKILLS.push({ id: "farming", name: "Farming", icon: "x", level: () => 3, share: () => 0.5 }); r = get({ ...st0(), stab: "side" });
ok(U.stats.tabs3.every((k) => r.cells[k].on) && text(r, U.stats.list[0]) === "Farming\nLevel 3" && !r.cells[U.stats.listBars[0]].hidden, "adding a side skill brings up its tab, row and bar"); S.SIDE_SKILLS.length = 0;
// ---- whole visits, through the real loops
const visit = async (open, picks) => { shown.length = 0; answers.length = 0; answers.push(...picks, null); await open(); return shown.map((f) => Object.entries(U.flags).find(([, v]) => f.t.startsWith(v))?.[0]).join(" "); };
// 0.23.1: the number cards on a skill's page were gone in 0.23.0 (two cells had the same name in BOOK_UI.grim)
{
  props["mcrpg:found"] = JSON.stringify(["firebolt"]);
  const page = B.__test.renderGrimoire(p, { ...B.__test.newState("book"), view: "grimoire", gsel: "firebolt" });
  const cards = U.grim.stats.filter((k) => !page.cells[k].hidden).map((k) => text(page, k).replace("\n", " "));
  ok(cards.length > 1 && cards.some((c) => c.includes("damage")) && page.cells[U.grim.yourStats].on, `Firebolt's page shows its numbers: ${cards.join(", ")}`);
}
let path = await visit(() => B.openBookScreen(p), [U.grim.yourStats, U.stats.tabs2[1], U.stats.list[0], U.grim.back, U.stats.back]);
ok(path === "grimoire stats stats grimoire stats grimoire", `Grimoire > Your stats > Skills > a skill > Back > Back: ${path}`);
path = await visit(() => CS.openClassTable(p), [U.cls.stats, U.stats.tiles[1], U.stats.back]);
ok(path === "cls stats stats cls", `Class Table > Your stats > Fighter > Back: ${path}`);
path = await visit(() => CS.openClassTable(p), [U.cls.stats]); ok(path === "cls stats", "closing the stats closes the Class Table's visit too");
path = await visit(() => B.openStatsScreen(p), []); ok(path === "stats", "crouch + Grimoire opens the stats straight away");
console.log(bad ? `${bad} FAILED` : "all good"); process.exit(bad ? 1 : 0);
