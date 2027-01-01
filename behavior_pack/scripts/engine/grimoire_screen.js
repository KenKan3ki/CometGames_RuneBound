// The Grimoire (grimoire_screen in resource_pack/ui/spellbook_form.json): the collection of every skill, rune and seal.
// Categories on the left, or the picked page written up; 20 pages to a grid on the right with < > under it.
// A page shows its numbers on cards (up to six, two rows), then its text; "Page 1 of 2 ›" turns to the rest. The numbers and facts
// are the ones in the item's lore (facts.js). Cell places: tools/grimoire_pages.py.
import { guideOf } from "./class_guide.js";
import { CLASS, READY, classOf, levelOf, resOf, wholeBar } from "./classes.js";
import { ELEMENT_NAME, elementOf, progressBar, rarityOf } from "./codex.js";
import { BOOK_UI } from "./config.js";
import { cardsOf } from "./facts.js";
import { atLevel, growthLine, shownLevel } from "./growth_text.js";
import { blank, buildForm, placeFocus } from "./forms.js";
import { loadSeen, markSeen, noteFound } from "./found.js";
import { PART_NAME, actionsOf, equippedGear, gearName, hasMagic } from "./gear.js";
import { glyphMode, triggerWithButton } from "./glyphs.js";
import { describe, factLines, helperLine, levelLine, levelTag, needLevel, pageOf, sameEverywhere, sourceLines, spellBody, tipText, toolsOf } from "./page_text.js";
import { ORDERS, nextOrder, orderOf } from "./orders.js";
import { partyOn, setParty } from "./party.js";
import { book, dark, itemIcon, pic, ui } from "./pictures.js";
import { RECIPES } from "./recipes.js";
import { helpersOf } from "./send_away.js";
import { all, get } from "./registry.js";
import { runeFits } from "./runes.js";
import { ULTIMATES } from "./ultimate.js";

const U = BOOK_UI, G = BOOK_UI.grim;
const KIND = { spell: "Spell scroll", rune: "Rune", seal: "Seal" };
const FILTERS = [["all", "All", "textures/items/mcrpg_book_apprentice"], ["spell", "Scrolls", "textures/items/mcrpg_firebolt"],
  ["rune", "Runes", "textures/items/mcrpg_empower"], ["seal", "Seals", "textures/items/mcrpg_fire_seal"]];
const GEAR_PAGE = "@gear";   // st.gsel: "Your gear" instead of a scroll, rune or seal
/** st.gsel of a class's page ("How to play"), and the class it's about. */
export const classPageId = (id) => `@class:${id}`;
const classIn = (gsel) => (gsel?.startsWith("@class:") ? CLASS[gsel.slice(7)] : undefined);
const ORDER = { spell: 0, rune: 1, seal: 2 };
let sorted;   // every page in book order: skills, runes, seals, each by name
const everyPage = () => (sorted ??= all().sort((x, y) => ORDER[x.type] - ORDER[y.type] || x.name.localeCompare(y.name)));
const inFilter = (d, filter) => filter === "all" || d.type === filter;

/** @param {import("@minecraft/server").Player} player */
export function renderGrimoire(player, st) {
  const cells = blank(G.count), found = noteFound(player);
  cells[G.icon] = { icon: "textures/items/mcrpg_book_apprentice" };
  if (st.gfilter === "class") classGrid(cells, st); else grid(cells, player, st, found);
  header(cells, player, st);
  if (!st.gsel) {
    categories(cells, player, st, found);
    placeFocus(cells, st, st.gfilter === "class" ? G.classes : G.cats[FILTERS.findIndex(([f]) => f === st.gfilter)]);
    return { form: buildForm(U.flags.grimoire, "Grimoire", "", cells), cells };
  }
  if (st.gfrom !== "caller") cells[G.toList] = { text: "‹ All pages", key: "toList", on: () => { st.gsel = null; st.gfrom = null; } };
  const def = get(st.gsel), cls = classIn(st.gsel), known = !!def && found.has(def.id);
  const lines = cls ? writeUp(cells, st, st.gsel, { icon: cls.icon, title: cls.name, sub: "§8How to play" }, guideOf(cls.id)) : st.gsel === GEAR_PAGE ? gearPage(cells, player, st) : known && def.type === "spell" ? skillPage(cells, player, st, def) : known ? itemPage(cells, st, def) : def ? unknownPage(cells, player, def) : [];
  placeFocus(cells, st, G.tiles.find((k) => cells[k].key === `g:${st.gsel}`) ?? G.toList);
  return { form: buildForm(U.flags.grimoire, "Grimoire", lines.join("\n"), cells, [G.stats, G.stats2].reduce((mark, row, k) => (cells[row[0]].hidden ? mark : [U.flags.cards1, U.flags.cards2][k]), "")), cells };
}

/** Right page: how much of this category you've found, then its pages. */
function grid(cells, player, st, found) {
  const shown = everyPage().filter((d) => inFilter(d, st.gfilter)), seen = loadSeen(player);
  const per = G.tiles.length, pages = Math.max(1, Math.ceil(shown.length / per)), got = shown.filter((d) => found.has(d.id)).length;
  if (st.gpage >= pages) st.gpage = 0;
  const [, label, icon] = FILTERS.find(([f]) => f === st.gfilter) ?? FILTERS[0];
  cells[G.info] = { icon, text: `${label}\n§8Found ${got} of ${shown.length}` };
  cells[G.bar] = { icon: progressBar(got, shown.length) };
  shown.slice(st.gpage * per, st.gpage * per + per).forEach((d, k) => {
    const known = found.has(d.id);
    cells[G.tiles[k]] = { state: st.gsel === d.id ? "selected" : "normal", icon: known ? pic(d.id) : dark(d.id), isNew: known && !seen.has(d.id),
      text: known ? tipText(d, 1, player) : `${U.tip}§7???\n§7Not found yet${needLevel(d) ? ` · ${levelTag(player, d)}` : ""}\n `, key: `g:${d.id}`, alt: `tile:${k}`,
      on: () => { st.gsel = d.id; st.tool = null; if (known) markSeen(player, d.id); } };
  });
  if (pages > 1) {
    cells[G.prev] = { text: "‹", key: "prev", on: () => { st.gpage = (st.gpage + pages - 1) % pages; } };
    cells[G.next] = { text: "›", key: "next", on: () => { st.gpage = (st.gpage + 1) % pages; } };
    cells[G.pageNo] = { text: `§8Page ${st.gpage + 1} of ${pages}` };
  }
  cells[G.hint] = { text: st.partySaid ?? "§8Dark pages: not learned or found yet." };
  st.partySaid = undefined;
}

/** Right page of "Classes": all ten, a press shows how to play that one. */
function classGrid(cells, st) {
  cells[G.info] = { icon: "textures/blocks/mcrpg_class_table_top", text: "Classes\n§8How to play each" };
  READY.forEach((c, k) => {
    const id = classPageId(c.id);
    cells[G.tiles[k]] = { state: st.gsel === id ? "selected" : "normal", icon: c.icon, text: `${U.tip}§6${c.name}\n§7${c.short}\n `, key: `g:${id}`, alt: `tile:${k}`, on: () => { st.gsel = id; } };
  });
  cells[G.hint] = { text: st.partySaid ?? "§8Pick a class to read its page." };
  st.partySaid = undefined;
}

/** Back (from a page to the list or to your stats), the party switch and Your stats. */
function header(cells, player, st) {
  const back = (on) => { cells[G.back] = { text: "Back", key: "back", on }; };
  if (st.gfrom === "caller") back(() => "back");
  else if (st.gsel && st.gfrom === "stats") back(() => { const id = st.gsel; Object.assign(st, { gsel: null, gfrom: null, view: "stats", focus: { key: `k:${id}` } }); });
  else if (st.gsel) back(() => { st.gsel = null; });
  cells[G.yourStats] = { text: "Your stats", key: "stats", on: () => { Object.assign(st, { view: "stats", sback: "grimoire", gsel: null, gfrom: null, focus: null }); } };
  const cls = classOf(player);
  if (cls === "summoner" || cls === "necromancer") cells[G.orders] = { text: `Summons: ${ORDERS[orderOf(player)].short}`, key: "orders", on: () => { st.partySaid = `§8${ORDERS[nextOrder(player, helpersOf(player))].says}`; } };   // orders.js
  const on = partyOn(player);   // party.js: until real parties exist
  cells[G.party] = { state: on ? "selected" : "normal", text: `Party: ${on ? "on" : "off"}`, key: "party", on: () => {
    setParty(player, !on);
    st.partySaid = on ? "§8Your skills hit other players." : "§8Other players are in your party.";
  } };
}

/** Left page of the list: the categories, and Your gear. */
function categories(cells, player, st, found) {
  cells[G.head] = { text: "§5Pages" };
  FILTERS.forEach(([f, name, icon], k) => {
    const of = everyPage().filter((d) => inFilter(d, f)), got = of.filter((d) => found.has(d.id)).length;
    cells[G.cats[k]] = { state: st.gfilter === f ? "selected" : "normal", icon, text: `${name}\n§8${got} of ${of.length}`, key: `c:${f}`,
      on: () => { st.gfilter = f; st.gpage = 0; } };
  });
  const held = equippedGear(player).find((x) => hasMagic(x.data));
  cells[G.cats[FILTERS.length]] = { icon: held ? itemIcon(held.stack.typeId) : "textures/items/mcrpg_wand", text: "Your gear\n§8What it casts", key: `c:${GEAR_PAGE}`,
    on: () => { st.gsel = GEAR_PAGE; } };
  const own = classOf(player) ?? READY[0].id;
  cells[G.classes] = { state: st.gfilter === "class" ? "selected" : "normal", icon: CLASS[own].icon, text: "Classes\n§8How to play", key: "c:class", on: () => { st.gfilter = "class"; st.gsel = classPageId(own); } };
}

// ---------------------------------------------------------------- left page: the picked page written up. Each returns its lines.

/** How many lines of text fit under no cards, one row of them, two rows (on the smallest usual screen). */
const ROWS = [16, 13, 10];
/** The page's heading, and the part of the text that fits; a button by "All pages" turns to the next part. */
function writeUp(cells, st, key, { icon, title, sub }, text, rows = ROWS[0]) {
  const pg = pageOf(st, key, text, rows);
  cells[G.detail] = { icon, text: `${title}\n${sub}` };
  if (pg.turn) cells[G.turn] = pg.turn;
  return pg.lines;
}
function skillPage(cells, player, st, plain) {
  const lvl = shownLevel(plain, levelOf(player, plain.cls)), def = atLevel(plain, lvl), grows = growthLine(def, lvl);
  const { tool, rows } = skillCards(cells, st, def, ULTIMATES[def.id]?.home ?? "wand"), r = rarityOf(def), level = levelLine(player, def), now = helperLine(player, def);
  const text = [...(level ? [level] : []), ...(now ? [now] : []), ...(grows ? [`§8${grows}§r`] : []), ...factLines(def), "", ...spellBody(def, tool), ...sourceLines(def)];
  const sub = `${r.color}${r.name}§8 · ${ELEMENT_NAME[elementOf(def.id)] ?? CLASS[def.cls]?.name ?? "Every class"}`;
  return writeUp(cells, st, `g:${def.id}:${tool}`, { icon: pic(def.id), title: def.name, sub }, text, ROWS[rows]);
}
function itemPage(cells, st, def) {
  const r = rarityOf(def), sub = `${r ? `${r.color}${r.name}§8 · ` : "§8"}${def.imbue ? "Imbue seal" : KIND[def.type]}${def.singleUse ? " · single use" : ""}`;
  return writeUp(cells, st, `g:${def.id}`, { icon: pic(def.id), title: def.name, sub }, [...describe(def), ...sourceLines(def)], ROWS[numberCards(cells, cardsOf(def))]);
}
const gearPage = (cells, player, st) => writeUp(cells, st, "gear", { icon: ui("act_seals"), title: "Your gear", sub: "§8What you hold and wear casts" }, gearLines(player));
function unknownPage(cells, player, def) {
  cells[G.detail] = { icon: dark(def.id), text: `???\n§8${def.type === "spell" ? "Skill not learned yet" : `${KIND[def.type]} not found yet`}` };
  const level = levelLine(player, def);
  return [def.type === "spell" ? "§8You don't know this skill yet." : "§8You haven't held this one yet.", ...(level ? [level] : []), ...sourceLines(def, "Craft it from")];
}

const TOOL_ICON = { wand: "textures/items/mcrpg_wand", sword: "textures/items/diamond_sword", axe: "textures/items/iron_axe",
  pickaxe: "textures/items/diamond_pickaxe", other: "textures/spellbook/ui/tool_other", compass: "textures/items/compass_item" };
/** Number cards under the heading, three to a row. Returns how many rows there are. */
function numberCards(cells, cards, rows = [G.stats, G.stats2]) {
  const at = rows.flat();
  cards.slice(0, at.length).forEach((x, k) => { cells[at[k]] = { icon: book(`st_${x.icon}`), text: `${x.value}\n§8${x.caption}` }; });
  return Math.min(rows.length, Math.ceil(cards.length / 3));
}
/** A skill page's cards. A skill that works with several tools has a tab for each in place of the first row. Returns the tool shown and the rows taken. */
function skillCards(cells, st, def, prefer) {
  const tools = toolsOf(def), home = ULTIMATES[def.id]?.home;
  const tool = tools.includes(st.tool) ? st.tool : tools.includes(prefer) ? prefer : tools.includes(home) ? home : tools[0];
  if (tools.length < 2 || sameEverywhere(def)) return { tool, rows: numberCards(cells, cardsOf(def)) };
  tools.slice(0, G.tools.length).forEach((t, k) => {
    cells[G.tools[k]] = { state: t === tool ? "selected" : "normal", icon: TOOL_ICON[t] ?? TOOL_ICON.other, text: t === home ? "★" : "",
      on: () => { st.tool = t; } };
  });
  numberCards(cells, cardsOf(def), [G.stats2]);
  return { tool, rows: 2 };
}

/** "Your gear": what each piece held or worn casts, a line per trigger. */
function gearLines(player) {
  const lines = [], mode = glyphMode(player);
  for (const g of equippedGear(player)) {
    if (!hasMagic(g.data)) continue;
    lines.push(`§5${gearName(g.stack)}§8 · ${PART_NAME[g.part]}`);
    for (const a of actionsOf(g.part, g.stack.typeId)) {
      const list = g.data.binds[a.id].filter(Boolean);
      if (list.length) lines.push(`§8${triggerWithButton(a, mode)}:§r ${chainText(list)}`);
    }
    const seals = g.data.seals.filter(Boolean);
    if (seals.length) lines.push(`§8Seals:§r ${seals.map((x) => get(x).name).join(", ")}`);
    lines.push("");
  }
  if (!lines.length) lines.push("Nothing you hold or wear has spells yet.", "",
    `§8Craft an Arcane Table (${RECIPES.arcane_table}) and use it: it shows every weapon and armor you carry.`);
  else {
    const cls = classOf(player);
    if (cls) lines.push(`§8${CLASS[cls].name}: max ${resOf(cls).name.toLowerCase()} ${Math.floor(wholeBar(player, cls))}. ${CLASS[cls].name} levels${cls === "mage" ? " and Mana Crystals" : ""} raise it.`);
  }
  return lines;
}

/** A chain written out for the page: each spell with the modifier runes in front of it. */
function chainText(list) {
  const out = []; let mods = [];
  for (const id of list) {
    const def = get(id);
    if (def.type === "rune" && def.kind === "modifier") { mods.push(def); continue; }
    const on = mods.filter((m) => runeFits(m, def)).map((m) => m.name);
    out.push(def.type === "spell" ? `§r${def.name}${on.length ? ` §5+${on.join("+")}` : ""}` : `§5${def.name.toLowerCase()}`);
    if (def.type === "spell") mods = [];
  }
  if (mods.length) out.push(`§4${mods.map((m) => m.name).join("+")} (no skill after)`);
  return out.join(" §8› ");
}
