// The weapon screen (weapon_screen in resource_pack/ui/spellbook_form.json): one piece of gear.
// Triggers in a column on the left; on the right the casting circle of the picked trigger (or its seal sockets) and the
// bag under it. One press does the thing: a scroll goes in the next free slot, a filled slot gives its scroll back.
// The changes themselves are in gear_edit.js.
import { carriedItems } from "./book.js";
import { CLASS, classOf, resMax, weaponClassOf } from "./classes.js";
import { units } from "./codex.js";
import { BOOK_UI, CHARGES, KIND_NAME, MAX_SCROLLS, kindGoes } from "./config.js";
import { chargeText, needOf } from "./charge.js";
import { listOf } from "./facts.js";
import { BLANK, blank, buildForm, placeFocus } from "./forms.js";
import { loadSeen, markSeen } from "./found.js";
import { PARTS, actionsOf, equippedGear, gearAt, gearName, loadGear, sealsOf } from "./gear.js";
import { addItem, carriedFor, fitsGear, openSlots, retrieve, retrieveAll, undo } from "./gear_edit.js";
import { badgeOf, glyphMode, triggerName } from "./glyphs.js";
import { sealProduct } from "./mana.js";
import { tipText } from "./page_text.js";
import { actionOf, dark, itemIcon, pic, ui } from "./pictures.js";
import { RECIPES } from "./recipes.js";
import { all, get } from "./registry.js";
import { backIn, chainPrice, isSub, runeCostText, runeFits } from "./runes.js";

const U = BOOK_UI, W = BOOK_UI.wp;

/** The class whose resource a piece spends: a held weapon its own class's (wand: mana, sword: actions), armor your active class's. */
export const gearClass = (player, data) => (data.part === "hand" ? weaponClassOf(data.typeId) : classOf(player));

/** @param {import("@minecraft/server").Player} player */
export function renderWeapon(player, g, st) {
  const { data } = g, mode = glyphMode(player), cells = blank(W.count), actions = actionsOf(data.part, data.typeId);
  if (st.view !== "seals" && !actions.some((a) => a.id === st.view)) st.view = actions[0]?.id ?? "seals";
  cells[W.icon] = { icon: itemIcon(g.stack.typeId) };
  const rows = [...actions, { id: "seals" }].slice(0, W.triggers.length);
  triggerColumn(cells, data, st, rows, mode);
  circle(cells, player, data, st, mode);
  if (st.view !== "seals") priceLine(cells, player, data, st);
  buttons(cells, player, data, st);
  bag(cells, player, data, st);

  // Header: the Grimoire, and Back to the gear list when you hold or wear more than one piece
  cells[W.grimoire] = { icon: "textures/items/mcrpg_book_apprentice", text: `${U.tip}§6Grimoire\n§7Every scroll, rune and seal\n `, key: "grimoire",
    on: () => { st.gback = st.view; st.view = "grimoire"; st.gsel = null; st.focus = null; } };
  if (PARTS.filter((p) => gearAt(player, p)).length > 1) cells[W.back] = { text: "Back", key: "back", on: () => "gear" };

  placeFocus(cells, st, W.triggers[rows.findIndex((r) => r.id === st.view)]);
  return { form: buildForm(U.flags.wp, gearName(g.stack), "", cells), cells };
}

/** Left page: one big button per trigger, then Seals. Each row shows its slots as beads under its name. */
function triggerColumn(cells, data, st, rows, mode) {
  cells[W.head] = { text: "§5Pick a trigger" };
  rows.forEach((r, k) => {
    const seals = r.id === "seals", list = seals ? data.seals : data.binds[r.id], badge = !seals && badgeOf(r.id, mode);
    cells[W.triggers[k]] = { state: st.view === r.id ? "selected" : "normal", icon: ui(`act_${r.id}`), key: `t:${r.id}`,
      text: seals ? "Seals" : triggerName(r, mode),
      on: () => { if (st.view !== r.id) { st.view = r.id; st.invOffset = 0; st.undo = null; } } };
    list.slice(0, W.beads[k].length).forEach((id, j) => { cells[W.beads[k][j]] = { icon: id ? pic(id) : BLANK }; });
    if (badge) cells[W.badges[k]] = { icon: badge };
  });
}

/** The circle's slot cells for n slots (4, 6 or 8) or n seal sockets (1 to 4). */
const ringFor = (n, seals) => (seals ? W[`seal${Math.min(4, Math.max(1, n))}`] : n <= 4 ? W.ring4 : n <= 6 ? W.ring6 : W.ring8);
/** A rune's cost on its slot ("+50%", "half"), short enough for the corner. */
const runeBadge = (def) => (def.costShare || def.costFlat ? runeCostText(def).replace(/ souls?/, "") : def.priceMult === 0.5 ? "half" : "");

/** Right page, top: the picked trigger and its slots around it. */
function circle(cells, player, data, st, mode) {
  const isSeals = st.view === "seals", act = actionOf(st.view), badge = !isSeals && badgeOf(st.view, mode);
  // the trigger's note ("left trigger") only when it leaves room for the cost on the right
  const name = isSeals ? "Seals" : triggerName(act, mode), sub = isSeals ? "held or worn" : act?.sub;
  cells[W.rhead] = { text: `§5${name}${sub && name.length + sub.length <= 20 ? `§8 · ${sub}` : ""}` };
  cells[W.medal] = { icon: ui(`act_${st.view}`) };
  if (badge) cells[W.medalBadge] = { icon: badge };
  const slots = openSlots(data, st), ring = ringFor(slots.length, isSeals), idle = isSeals ? new Set() : idleSlots(slots);
  st.slotCount = Math.min(slots.length, ring.length);
  slots.slice(0, st.slotCount).forEach((id, i) => {
    const def = id && get(id);
    const sub = subHere(slots.slice(0, i), def), own = (def?.cost ?? 0) / (sub ? 2 : 1);   // a sub's own half price
    const cost = !def || isSeals ? "" : def.type === "rune" ? (idle.has(i) ? "§4off" : runeBadge(def)) : CHARGES[st.view] ? String(needOf({ parts: [{ def, runes: [], sub }] }, st.view, player).n ?? "") : own ? String(Math.ceil(own)) : "";
    cells[ring[i]] = { icon: id ? pic(id) : BLANK, text: cost, key: `s:${i}`, on: () => {
      if (openSlots(loadGear(player, st.ref)?.data ?? data, st)[i]) retrieve(player, st, i); else st.msg = "§8Empty. Press a scroll below to fill it.";
    } };
  });
}
/** Is this scroll a sub behind these slots? */
export const subHere = (before, def) => def?.type === "spell" && before.some((id) => id && isSub(def, get(id)));
/** Which slots hold a rune that changes nothing there (it costs nothing either): the wrong kind of skill after it, or none. */
export function idleSlots(slots) {
  const out = new Set(); let mods = [];
  slots.forEach((id, i) => {
    const d = id && get(id);
    if (d?.type === "rune" && d.kind === "modifier") mods.push([i, d]);
    else if (d?.type === "spell") { for (const [k, r] of mods) if (!runeFits(r, d)) out.add(k); mods = []; }
  });
  for (const [k] of mods) out.add(k);
  return out;
}

/** What a trigger costs, of what you can hold: { cost, max, text }. seals: the ones that count (sealsOf). */
export function priceOf(player, data, view, seals) {
  if (CHARGES[view]) return { cost: 0, max: 0, text: chargeText(data.binds[view].filter(Boolean), view, player) };   // 0.53.0: hits and armor charge up
  const cls = gearClass(player, data), max = resMax(player, cls, seals);
  const price = chainPrice(data.binds[view].filter(Boolean), { res: CLASS[cls]?.res, player, preview: true });
  const exact = price.cost * sealProduct(seals, "manaCostMult"), cost = Number.isInteger(exact * 2) ? exact : Math.round(exact);
  const text = `${cost > max ? "§4" : "§1"}${cost}§8 of ${Math.floor(max)}`;
  // the Fighter's runes cost time, not actions: say how long until they're back
  const slow = cls === "fighter" && price.parts.some((p) => p.runes.length);
  return { cost, max, text: slow ? `${text} · back in ${+backIn(price).toFixed(1)} s` : `${text} ${units(cls, max)}${price.health ? " + 1 heart" : ""}` };
}
/** The same in words and as 20 pips. */
function priceLine(cells, player, data, st) {
  const { cost, max, text } = priceOf(player, data, st.view, sealsOf(equippedGear(player)));
  cells[W.rmana] = { text: CHARGES[st.view] ? `§1${text}` : text };
  if (CHARGES[st.view]) return;
  cells[W.barA] = { icon: pips(cost, max, 0) };
  cells[W.barB] = { icon: pips(cost, max, 10) };
}
/** Ten of the 20 pips, from the `from`-th: paid (full), or over what you can hold. */
function pips(cost, max, from) {
  const per = Math.max(max, cost, 1) / 20, paid = Math.min(cost, max);
  let full = 0, over = 0;
  for (let k = from; k < from + 10; k++) { if (k * per < paid) full++; else if (k * per < cost) over++; }
  return U.manaBar(full, over, 0);
}

/** Take all and Undo: always shown, so the D-pad can always land on them. */
function buttons(cells, player, data, st) {
  const filled = openSlots(data, st).some(Boolean);
  cells[W.takeAll] = { text: "Take all", key: "takeAll", state: filled ? "normal" : "dim",
    on: () => { if (filled) retrieveAll(player, st); else st.msg = "§8Nothing to take out."; } };
  cells[W.undo] = { text: "Undo", key: "undo", state: st.undo ? "normal" : "dim",
    on: () => { if (st.undo) undo(player, st); else st.msg = "§8Nothing to undo yet."; } };
}

/** Right page, bottom: what you carry that can go here, 10 to a page (the 10th tile turns the page). */
function bag(cells, player, data, st) {
  const carried = carriedFor(player, data, st), size = W.bag.length, seen = loadSeen(player);
  const paged = carried.length > size, per = paged ? size - 1 : size;
  if (st.invOffset >= carried.length) st.invOffset = 0;
  cells[W.bagHead] = { text: `§5${st.view === "seals" ? "Your seals" : "Your bag"}${carried.length ? `§8 · ${carried.length}` : ""}` };
  const here = st.view === "seals" ? [] : openSlots(data, st).map((id) => id && get(id)).filter((d) => d?.type === "spell" && CLASS[d.cls]?.subs);
  const hint = here.length && here.length < MAX_SCROLLS && !CHARGES[st.view] ? "§8Scrolls you add now are subs: half power, half price." : "§8Press one to add it.";
  cells[W.msg] = { text: st.msg || (carried.length ? hint : "") };
  if (!carried.length) { cells[W.empty] = emptyCard(player, st, data); return; }
  for (const k of W.bag) cells[k] = { state: "dim", icon: BLANK };
  carried.slice(st.invOffset, st.invOffset + per).forEach(([id, count], k) => {
    cells[W.bag[k]] = { icon: pic(id), text: tipText(get(id), count), isNew: !seen.has(id), key: `b:${id}`, alt: `bag:${k}`,
      on: () => { markSeen(player, id); addItem(player, st, id); } };
  });
  if (!paged) return;
  const pages = Math.ceil(carried.length / per), at = Math.floor(st.invOffset / per) + 1;
  cells[W.bag[size - 1]] = { icon: ui("chevron"), text: `${U.tip}§6More\n§7Page ${at} of ${pages}\n `, key: "bagMore",
    on: () => { st.invOffset = st.invOffset + per >= carried.length ? 0 : st.invOffset + per; } };
}

/** The cheapest skill or seal that has a recipe and passes `ok`: something to craft first. */
const cheapest = (type, ok) => all().filter((d) => d.type === type && RECIPES[d.id] && ok(d))
  .sort((x, y) => (x.cost ?? 0) - (y.cost ?? 0) || x.name.localeCompare(y.name))[0];
/** The card shown in place of an empty bag: why it's empty and what to do. */
function emptyCard(player, st, data) {
  const isSeals = st.view === "seals";
  const carried = [...carriedItems(player).keys()].map(get), fits = (d) => fitsGear(d, data, isSeals ? undefined : st.view);
  const other = carried.filter((d) => (d.type === "seal") !== isSeals).length;
  const example = cheapest(isSeals ? "seal" : "spell", fits), wrong = !isSeals && carried.some((d) => d.type !== "seal" && !fits(d));
  const kinds = isSeals ? "" : listOf(Object.keys(KIND_NAME).filter((k) => kindGoes(k, st.view)).map((k) => KIND_NAME[k]));
  const lines = [wrong ? `§5Only ${data.part === "hand" ? `${CLASS[gearClass(player, data)]?.name ?? "class"} ` : ""}${kinds} scrolls go here`
    : isSeals ? "§5No seals in your bag" : "§5No scrolls or runes in your bag"];
  if (other) lines.push(isSeals ? `§8Your ${other} scroll${other > 1 ? "s and runes go" : " goes"} in the trigger rows.`
    : `§8Your ${other} seal${other > 1 ? "s go" : " goes"} in Seals.`);
  if (isSeals && example) lines.push(`§8Try crafting §r${example.name}§8 from ${RECIPES[example.id]}.`);
  else if (!isSeals) lines.push("§8Write scrolls of the skills you know at a §rScribing Desk§8.");
  return { icon: example ? dark(example.id) : BLANK, text: lines.join("\n") };
}
