// The Arcane Table (0.45.0): a chest screen in the book look (John: "use a chest ui type thing to do the scroll adding ... everything is getting saved inside
// the item"). The table is a block with slots like the Kitchen Counter (food/counter.js explains the pictures and why a press is a quick move). The screen is
// ui/arcane_table.json, written by tools/arcane/arcane_ui.py from the numbers in tools/arcane/layout.py.
//
// NOTHING REAL IS EVER KEPT IN THE TABLE. That's what makes it safe:
//   Your gear     stays where it is, in your bag or on you. Its loadout (gear.js) is the only truth, read again at every press
//   The circle    shows pictures of the scrolls saved on the gear. Take one out and it becomes the real scroll in your bag, and only if the gear still has it
//   A scroll in   is used up at once and saved on the gear, in the same tick
// So closing the screen, breaking the table, leaving the world or a crash has nothing to lose, and a picture that gets away (a drop, a hopper) is worth nothing:
// food/counter.js deletes pictures on the ground and in any bag.
import { EquipmentSlot, ItemStack, system, world } from "@minecraft/server";
import { clearGhost } from "../skills/scribing_desk.js";
import { handOver } from "../food/eating.js";
import { isGhost } from "../food/counter.js";
import { attempt } from "./attempt.js";
import { inventoryOf } from "./book.js";
import { CLASS, weaponClassOf } from "./classes.js";
import { ARCANE_TABLE, CHARGES, GHOST } from "./config.js";
import { markSeen, noteFound } from "./found.js";
import { actionsOf, allGear, equippedGear, gearName, putGear, sealsOf } from "./gear.js";
import { fitsGear, idleSlots, kindRefusal, mainSlot, priceOf, subHere } from "./gear_edit.js";
import { glyphMode } from "./glyphs.js";
import { newItem } from "./lore.js";
import { refuse, renewed } from "./refuse.js";
import { get, idOfType, typeIdOf } from "./registry.js";
import { SHAPE_NAME, runeFits, runeForClass } from "./runes.js";
import * as V from "./vec.js";

const range = (from, n) => Array.from({ length: n }, (_, i) => from + i);
export const ROW = 8, SEALS = 4;   // slots in a trigger's row; the fifth row is the seals
/** The same numbers as in arcane_ui.py. medal: the middle of the circle. scrolls: 4 rows of 8, then 3 seals. */
export const SLOT = { medal: 0, scrolls: 1, seals: 33, rows: range(36, 5), worn: range(41, 4), bag: range(45, 5), title: 50, cost: 51 };
export const SLOTS = 52;
const LAST_SCROLL = 35;

// What a picture says, hidden in its name as colour codes (arcane_ui.py: tok). A digit and then a letter, so two codes side by side never make a third.
const tok = (n) => (n < 60 ? `§${Math.floor(n / 6)}§${"abcdef"[n % 6]}` : `§${(n - 60) % 10}§${"ghijs"[Math.floor((n - 60) / 10)]}`);
export const T = { row: 0, worn: 5, bag: 9, more: 14, scroll: 15, open: 16, hidden: 17, locked: 18, none: 19, size: 20, act: 24, badge: 36, view: 42, on: 47, seals: 52, keys: 55, main: 60, sub: 92, idle: 100 };
export const ACT = ["use", "use_sneak", "hit_mob", "hold", "draw", "draw_sneak", "arrow_hit", "bolt", "hurt", "land", "kill", "low_hp"];
const BADGE = { ps: 0, xbox: 2, kb: 4 };   // then the use button, and one more for the hit button
// The title's name also says all the screen has to know about the rows and the circle: which row is open (view), which ones there are (on), their triggers
// (act), sizes and badges. The price's name says which scroll is the main one on each trigger (main: row x 8 + place), and on the open one which are subs (sub:
// place) and which do nothing (idle: place). A press empties the slot you pressed until the script fills it again, so nothing you look at may hang on a row's
// own slot, and the game hides every name while the cursor picks something up (arcane_ui.py data()).
const BLANK = "mcrpg:kitchen_blank";
const says = (name, n) => name.includes(tok(n));
const WORN = ["head", "chest", "legs", "feet"];

const NEAR = 6, HOLD = 200, SAY = 100, AGAIN = 10;   // blocks; ticks a table stays yours after you looked away; ticks a message stays; ticks until a full look when nothing moved
const sessions = new Map();   // table's place -> { who, block, ref: { id, typeId, worn, part, slot }, view: open row, page of the bag's gear, drawn, lifted, msg, look,
//                             dirty: something in the bag changed, next: tick of the next full look, empty: how many of the table's slots were empty after the last }
const placeOf = (b) => `${b.dimension.id} ${b.location.x} ${b.location.y} ${b.location.z}`;
const boxOf = (b) => { try { return b.typeId === ARCANE_TABLE ? b.getComponent("minecraft:inventory")?.container : undefined; } catch { return undefined; } };
const sessionOf = (player) => [...sessions.values()].find((s) => s.who === player.id);
const say = (s, text) => { s.msg = text; s.msgUntil = system.currentTick + SAY; };
const where = (i) => (i >= SLOT.seals ? [SEALS, i - SLOT.seals] : [Math.floor((i - SLOT.scrolls) / ROW), (i - SLOT.scrolls) % ROW]);
const isScrollSlot = (i) => i >= SLOT.scrolls && i <= LAST_SCROLL;
/** The slots of one row of a loadout (its array itself), or undefined when the piece doesn't have that row. */
const listOf = (g, r) => (r === SEALS ? g.data.seals : g.data.binds[actionsOf(g.part, g.stack.typeId)[r]?.id]);

/** The piece on the table, wherever it is now: in its old place, else anywhere on the player with the same id. */
function pieceOf(player, s, all) {
  const ref = s.ref;
  if (!ref) return undefined;
  all ??= allGear(player);
  const same = (g) => g.stack.typeId === ref.typeId && g.id === ref.id;
  const g = all.find((x) => same(x) && x.worn === ref.worn && (x.worn ? x.part === ref.part : x.slot === ref.slot)) ?? all.find(same);
  if (g) Object.assign(ref, { worn: g.worn, part: g.part, slot: g.slot });
  return g;
}
const lockedFor = (player, g) => !!g.data.owner && g.data.owner !== player.id;

/** Put a piece on the table. Gives it an id, so it's found again when it moves. */
function choose(player, s, g) {
  if (lockedFor(player, g)) return say(s, `§cBound to ${g.data.ownerName ?? "someone else"}`);
  const orphans = g.data.orphans.splice(0, inventoryOf(player).emptySlotsCount);   // what its triggers no longer hold (an older version): back to you, as many as fit
  if (!g.id || orphans.length) putGear(player, g, g.data);
  for (const id of orphans) handOver(player, newItem(typeIdOf(id)));
  s.ref = { id: g.id, typeId: g.stack.typeId, worn: g.worn, part: g.part, slot: g.slot };
  s.view = 0; s.lifted.clear(); s.msg = "";
  if (orphans.length) say(s, `${orphans.length} scroll${orphans.length > 1 ? "s don't" : " doesn't"} go there any more: back in your bag`);
  return true;
}

// ---------------------------------------------------------------- scrolls in and out

const isModifier = (def) => def.type === "rune" && def.kind === "modifier";
const names = (l) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}` : l[0]);
/** Why this can't go on the piece at all, or undefined. */
function refusal(def, g, r) {
  if (r === SEALS && def.type !== "seal") return "Pick a trigger first";
  if (def.type === "seal") {
    if (!fitsGear(def, g.data)) return `${def.name} goes on ${def.goesOn === "weapon" ? "weapons" : "armor"}`;
    const imbued = def.imbue && g.data.seals.find((x) => x && get(x)?.imbue);
    if (imbued) return `One imbue seal per item: take ${get(imbued).name} out first`;
    return g.data.seals.includes(def.id) ? `This already has ${def.name}` : undefined;
  }
  const no = kindRefusal(def, g.data, actionsOf(g.part, g.stack.typeId)[r].id);
  if (no && (def.cls === weaponClassOf(g.stack.typeId) || g.part !== "hand" || def.type === "rune")) return no;
  if (fitsGear(def, g.data)) return undefined;
  const cls = weaponClassOf(g.stack.typeId);
  if (def.type === "spell") return `Only ${CLASS[cls]?.name ?? "class"} skills go on this`;
  return def.cls && !runeForClass(def, cls) ? `${def.name} is a ${CLASS[def.cls]?.name} rune` : `${def.name} only works for caster classes`;
}
/** A rune changes the skill after it. One that landed where it does nothing moves in front of the last skill here that it works on. Returns why not, if it
 *  works on none of them. */
function settle(list, at) {
  const rune = get(list[at]), skill = (i) => (list[i] && get(list[i])?.type === "spell" ? get(list[i]) : undefined), skills = list.map((_, i) => i).filter(skill);
  const next = skills.find((i) => i > at);
  if (!skills.length || (next !== undefined && runeFits(rune, skill(next)))) return undefined;
  const to = skills.filter((i) => runeFits(rune, skill(i))).pop();
  if (to === undefined) {
    const kinds = (rune.fits ?? []).map((k) => SHAPE_NAME[k]);
    return `${rune.name} does nothing on ${skill(skills[skills.length - 1]).name}: it's for ${names(kinds) ?? "other skills"}`;
  }
  const rest = list.filter((id, i) => id && i !== at);
  rest.splice(list.slice(0, to).filter((id, i) => id && i !== at).length, 0, rune.id);
  for (let i = 0; i < list.length; i++) list[i] = rest[i] ?? null;
  return undefined;
}

/** Something real landed on the table, in slot i: a scroll, rune or seal goes on the gear, a piece of gear becomes the one on the table, anything else goes
 *  back. `stack` is already out of the slot. */
function arrive(player, s, stack, i) {
  const back = (why) => { handOver(player, stack); if (why) say(s, `§c${why}`); };
  const id = idOfType(stack.typeId), def = id && get(id);
  if (!def) return gearIn(player, s, stack);
  const g = pieceOf(player, s);
  if (!g) return back("Put a weapon or armor on the table first");
  const [r0, p0] = isScrollSlot(i) ? where(i) : [s.view, -1], r = def.type === "seal" ? SEALS : s.view, no = refusal(def, g, r);
  if (no) return back(no);
  const list = listOf(g, r), at = r === r0 && p0 >= 0 && p0 < list.length ? p0 : list.findIndex((x) => !x);
  if (at < 0) return back("Every slot is full: take one out first");
  const old = list[at];
  list[at] = def.id;
  const useless = isModifier(def) && r !== SEALS ? settle(list, at) : undefined;
  if (useless) return back(useless);
  if (def.bindsToOwner) { g.data.owner = player.id; g.data.ownerName = player.name; }   // an Owner Lock seal: only this player can use it
  putGear(player, g, g.data);   // saved on the gear first, and the item is already gone: never both
  s.lifted.clear(); s.msg = "";
  if (old) handOver(player, newItem(typeIdOf(old)));
  if (stack.amount > 1) { stack.amount--; handOver(player, stack); }
  markSeen(player, def.id);
  if (r === SEALS) { if (s.view !== SEALS) say(s, `${def.name} is in Seals`); return undefined; }
  const idle = [...idleSlots(list)].map((k) => get(list[k]).name);
  if (isModifier(def) && !list.some((x) => x && get(x)?.type === "spell")) say(s, "Now add a skill after it");
  else if (idle.length) say(s, `${names(idle)} ${idle.length > 1 ? "do" : "does"} nothing there`);
  else if (subHere(list.slice(0, at), def)) say(s, `${def.name} is a sub: half power${CHARGES[actionsOf(g.part, g.stack.typeId)[r].id] ? "" : def.cls === "fighter" ? ", no action" : ", half price"}`);
  return undefined;
}
/** Gear dropped on the table, or pressed in your bag: it goes back to its slot and is the one on the table now. */
function gearIn(player, s, stack) {
  const bag = inventoryOf(player), was = s.slots.get(key(stack)), home = was !== undefined && !bag.getItem(was) ? was : undefined;
  if (home === undefined) handOver(player, stack); else bag.setItem(home, stack);
  const g = allGear(player).find((x) => !x.worn && key(x.stack) === key(stack) && (home === undefined || x.slot === home));
  if (g) choose(player, s, g); else say(s, "§cOnly scrolls, runes, seals and gear go here");
}
function key(stack) { let id; try { id = stack.getDynamicProperty("mcrpg:gear_id"); } catch { /* a stack */ } return `${stack.typeId} ${id ?? ""}`; }

/** The picture of a scroll came off the table: if the gear still has that scroll there, it's yours now. slot: where the picture landed in the bag. */
function takeOut(player, s, r, p, id, slot) {
  const g = pieceOf(player, s), list = g && listOf(g, r);
  if (!list || list[p] !== id) return;
  list[p] = null;
  if (get(id)?.bindsToOwner) { delete g.data.owner; delete g.data.ownerName; }
  putGear(player, g, g.data);
  s.lifted.clear(); s.msg = "";
  const it = newItem(typeIdOf(id)), bag = inventoryOf(player), stacks = range(0, bag.size).some((i) => { const x = bag.getItem(i); return x?.typeId === it.typeId && x.amount < x.maxAmount; });
  if (stacks || slot === undefined || bag.getItem(slot)) handOver(player, it); else bag.setItem(slot, it);
}
/** A picture was dropped in another slot of the circle: the two change places. */
function move(player, s, r, p, id, i) {
  const g = pieceOf(player, s), list = g && listOf(g, r), [r1, p1] = where(i);
  if (!list || list[p] !== id || r1 !== r || r !== s.view || p1 >= list.length) return;
  [list[p], list[p1]] = [list[p1], list[p]];
  putGear(player, g, g.data);
}
/** Which scroll a picture stands for: [row, place] of the slot it was drawn in. */
const FROM = new RegExp(`${tok(T.scroll)}§r§([0-9])§r§([0-9])`), source = (name) => { const m = FROM.exec(name); return m ? [+m[1], +m[2]] : undefined; };
/** Is a picture where it doesn't belong? Any but its own scroll in a place of the circle, or a scroll in the middle: somebody put it there with the cursor. */
function astray(i, name) {
  const from = source(name), [r, p] = where(i);
  return isScrollSlot(i) ? !from || from[0] !== r || from[1] !== p : i === SLOT.medal && !!from;
}

// ---------------------------------------------------------------- pictures

// look() has just read every slot, so s.drawn says what's in the table: undefined is an empty slot. Only what's different is written.
function put(box, s, i, typeId, name, make) {
  const now = `${typeId} ${name}`;
  if (s.drawn[i] === now) return;
  const it = make?.() ?? new ItemStack(typeId, 1);
  it.nameTag = GHOST + name;
  box.setItem(i, it);
  s.drawn[i] = now;
}
const clear = (box, s, i) => { if (s.drawn[i] !== undefined) box.setItem(i, undefined); s.drawn[i] = undefined; };
const HIDE = tok(T.hidden);

function draw(box, s, player) {
  const all = allGear(player), g = pieceOf(player, s, all), acts = g ? actionsOf(g.part, g.stack.typeId) : [], is = (x) => !!g && x.worn === g.worn && (x.worn ? x.part === g.part : x.slot === g.slot);
  for (const x of all) if (!x.worn) s.slots.set(key(x.stack), x.slot);   // where a piece was, for when it's dropped on the table
  if (s.view !== SEALS && g && !acts[s.view]) s.view = 0;
  const gear = (i, x, press) => put(box, s, i, x.stack.typeId, `${tok(press)}${is(x) ? tok(T.open) : ""}${lockedFor(player, x) ? tok(T.locked) : ""}§r§f${gearName(x.stack)}`);
  // what you wear, and what's in your bag: 5 cells, the last one turns the page when there's more
  SLOT.worn.forEach((i, k) => { const x = all.find((y) => y.worn && y.part === WORN[k]); if (x) gear(i, x, T.worn + k); else put(box, s, i, BLANK, tok(T.none)); });
  const mine = all.filter((x) => !x.worn), n = SLOT.bag.length, many = mine.length > n, per = many ? n - 1 : n, pages = Math.ceil(mine.length / per) || 1;
  s.page %= pages; s.list = mine.slice(s.page * per, (s.page + 1) * per);
  SLOT.bag.forEach((i, k) => { if (s.list[k] && k < per) gear(i, s.list[k], T.bag + k); else if (many && k === n - 1) put(box, s, i, BLANK, `${tok(T.more)}§r§fPage ${s.page + 1} of ${pages}`); else put(box, s, i, BLANK, HIDE); });
  // the middle, the triggers, the circle
  if (g) put(box, s, SLOT.medal, g.stack.typeId, `§r§f${gearName(g.stack)}`); else clear(box, s, SLOT.medal);
  SLOT.rows.forEach((i, r) => put(box, s, i, BLANK, g && listOf(g, r) ? tok(T.row + r) : HIDE));   // only something to press
  for (let i = SLOT.scrolls; i <= LAST_SCROLL; i++) {
    const [r, p] = where(i), list = g && listOf(g, r), id = list?.[p];
    if (id && !s.lifted.has(i)) {
      const sub = r !== SEALS && subHere(list.slice(0, p), get(id));
      put(box, s, i, typeIdOf(id), `${tok(T.scroll)}§r§${r}§r§${p}§r§f${get(id).name}${sub ? "§7 · sub" : ""}`, () => newItem(typeIdOf(id)));
    }
    else clear(box, s, i);   // empty for real. A quick move may land in another trigger's row: arrive() puts it on the open one
  }
  // the title: a message, or the piece's name. Then the price
  const full = inventoryOf(player).emptySlotsCount === 0, text = s.msgUntil > system.currentTick && s.msg ? s.msg : full ? "§cYour bag is full: free one slot" : g ? gearName(g.stack) : all.length ? "Press a piece of your gear" : "You carry no gear that takes scrolls";
  put(box, s, SLOT.title, BLANK, `${g ? state(player, s, g, acts) : ""}§r${text}`);
  put(box, s, SLOT.cost, BLANK, g ? `${marks(s, g, acts)}${s.view !== SEALS ? price(player, g, acts[s.view].id) : "§8held or worn"}` : "");
}
/** The codes in front of the price: the MAIN and SUB name tags and the red on a scroll that does nothing. None for a scroll that's on the cursor. */
function marks(s, g, acts) {
  const out = [], here = (r, p) => !s.lifted.has(SLOT.scrolls + r * ROW + p);
  acts.forEach((_, r) => { const p = mainSlot(listOf(g, r)); if (p >= 0 && here(r, p)) out.push(T.main + r * ROW + p); });
  if (s.view !== SEALS) {
    const list = listOf(g, s.view), idle = idleSlots(list);
    list.forEach((id, p) => { if (!id || !here(s.view, p)) return; if (subHere(list.slice(0, p), get(id))) out.push(T.sub + p); if (idle.has(p)) out.push(T.idle + p); });
  }
  return out.map(tok).join("");
}
/** The codes in front of the title (see T). */
function state(player, s, g, acts) {
  const mode = glyphMode(player), size = g.data.binds[acts[0].id].length, seals = g.data.seals.length;
  return [T.view + s.view, ...acts.flatMap((a, r) => [T.on + r, T.act + ACT.indexOf(a.id)]), T.on + SEALS, T.size + size / 2 - 2, ...(seals ? [T.seals + seals - 1] : []),
    ...(acts[0].id === "use" && BADGE[mode] !== undefined ? [T.badge + BADGE[mode], T.badge + BADGE[mode] + 1] : []), ...(mode === "kb" ? [T.keys] : [])].map(tok).join("");
}
/** "34 of 100 mana", with two codes for the bar: how many of its 20 parts are paid, and how many are more than you can hold. */
function price(player, g, view) {
  const seals = sealsOf([...equippedGear(player).filter((x) => x.part !== g.part), g]), { cost, max, text } = priceOf(player, g.data, view, seals), per = Math.max(max, cost, 1) / 20;
  if (CHARGES[view]) return `§1${text}`;   // hits and armor: nothing from your bar
  const half = (from) => { let full = 0, over = false; for (let k = from; k < from + 10; k++) { if (k * per < Math.min(cost, max)) full++; else if (k * per < cost) over = true; } return full + (over && full < 10 ? 11 : 0); };
  return `${tok(half(0))}${tok(21 + half(10))}§r${text}`;
}

// ---------------------------------------------------------------- presses

/** A picture landed in the bag. The bag's slot is cleared already. */
function press(player, s, picture, slot) {
  const name = picture.nameTag ?? "", hit = (from, n) => range(0, n).find((k) => says(name, from + k));
  const from = says(name, T.scroll) && source(name);
  if (from) return takeOut(player, s, ...from, idOfType(picture.typeId), slot);
  if (says(name, T.none) || says(name, T.hidden)) return undefined;
  if (says(name, T.more)) { s.page++; return undefined; }
  const r = hit(T.row, 5), w = hit(T.worn, 4), b = hit(T.bag, 5);
  if (w !== undefined || b !== undefined) {
    const all = allGear(player), was = b !== undefined ? s.list?.[b] : undefined;
    const g = w !== undefined ? all.find((x) => x.worn && x.part === WORN[w]) : all.find((x) => !x.worn && x.slot === was?.slot && key(x.stack) === key(was.stack));
    if (g && g.stack.typeId === picture.typeId) choose(player, s, g);
  } else if (r !== undefined && s.ref) { s.view = r; s.msg = ""; s.lifted.clear(); }
  return undefined;
}

/** One look at a table in use: what landed on it, what was taken off, then draw it again. */
export function look(s, player) {
  const box = boxOf(s.block);
  if (!box) return;
  s.dirty = false; s.next = system.currentTick + AGAIN;
  for (let i = 0; i < SLOTS; i++) {
    const it = box.getItem(i), drawn = s.drawn[i];
    if (!it) { if (drawn && isScrollSlot(i)) s.lifted.set(i, system.currentTick); if (drawn) s.drawn[i] = undefined; continue; }   // picked up: not drawn again until it's put down
    if (!isGhost(it)) { box.setItem(i, undefined); s.drawn[i] = undefined; arrive(player, s, it, i); continue; }
    const name = it.nameTag ?? "", from = source(name);
    if (astray(i, name)) { if (from && isScrollSlot(i)) { move(player, s, ...from, idOfType(it.typeId), i); s.lifted.clear(); } box.setItem(i, undefined); s.drawn[i] = undefined; }
    else s.drawn[i] ??= "a picture from before";   // the scripts started again: drawn over
  }
  for (const [i, at] of s.lifted) if (system.currentTick - at > SAY) s.lifted.delete(i);
  draw(box, s, player);
  s.empty = SLOTS - s.drawn.filter(Boolean).length;
}
/** Has anything on the table moved since the last look? Reads only what the cursor can take or swap: the middle and the open row's scrolls. A press on any
 *  other picture is heard by onBag. */
function touched(s, box) {
  if (box.emptySlotsCount !== s.empty) return true;
  const open = range(s.view === SEALS ? SLOT.seals : SLOT.scrolls + s.view * ROW, s.view === SEALS ? 3 : ROW);
  return [SLOT.medal, ...open].some((i) => { const it = s.drawn[i] && box.getItem(i); return s.drawn[i] && (!isGhost(it) || astray(i, it.nameTag ?? "")); });
}

// ---------------------------------------------------------------- opening and closing

/** Start working at a table: with the weapon in your hand, else the first piece you wear, else the first in your bag. */
export function open(block, player) {
  const box = boxOf(block);
  if (!box || !player.isValid) return undefined;
  const had = sessionOf(player), k = placeOf(block);
  if (had && placeOf(had.block) !== k) end(had);
  const old = sessions.get(k), s = old?.who === player.id ? old : { who: player.id, block, view: 0, page: 0, lifted: new Map(), slots: new Map(), drawn: [], msg: "", msgUntil: 0 };
  Object.assign(s, { look: undefined, left: undefined, since: system.currentTick, block });
  sessions.set(k, s);
  noteFound(player);
  const all = allGear(player), hand = all.find((g) => !g.worn && g.slot === player.selectedSlotIndex);
  const first = [hand, ...all].find((g) => g && !lockedFor(player, g));
  if ((hand && !lockedFor(player, hand)) || !pieceOf(player, s)) { s.ref = undefined; if (first) choose(player, s, first); }
  look(s, player);
  return s;
}
/** Stop: the pictures go. Something real that landed in the last moment goes to the player, or stays in the table if they're gone. */
export function end(s, player) {
  sessions.delete(placeOf(s.block));
  const box = boxOf(s.block);
  for (let i = 0; i < (box?.size ?? 0); i++) {
    const it = box.getItem(i);
    if (!it || (!isGhost(it) && !player?.isValid)) continue;
    box.setItem(i, undefined);
    if (!isGhost(it)) handOver(player, it);
  }
}
/** Has the player closed the screen? The game doesn't say (@minecraft/server 2.4.0), but nobody can turn their head with it open. */
function away(s, player) {
  const now = player.getRotation(), was = s.look;
  if (!was || system.currentTick - s.since < 8) { s.look = now; return false; }   // still turning while they pressed the table
  if (Math.abs(now.x - was.x) > 0.5 || Math.abs(now.y - was.y) > 0.5) s.left ??= system.currentTick;
  return s.left !== undefined;
}
const far = (s, p) => p.dimension.id !== s.block.dimension.id || Math.hypot(p.location.x - s.block.location.x - 0.5, p.location.y - s.block.location.y - 0.5, p.location.z - s.block.location.z - 0.5) > NEAR;
/** A hopper would carry pictures off. They're worth nothing in a bag, but a furnace or a dispenser wouldn't know. */
function hopperAt(block) {
  const { dimension: d, location: l } = block;
  try { if (d.getBlock({ x: l.x, y: l.y - 1, z: l.z })?.typeId === "minecraft:hopper") return true; } catch { /* unloaded */ }
  try { return d.getEntities({ type: "minecraft:hopper_minecart", location: { x: l.x + 0.5, y: l.y - 0.5, z: l.z + 0.5 }, maxDistance: 1.5 }).length > 0; } catch { return false; }
}
export function tickTables() {
  if (!sessions.size) return;
  const players = new Map(world.getAllPlayers().map((p) => [p.id, p]));
  for (const s of [...sessions.values()]) attempt("arcane table", () => {
    const p = players.get(s.who), dead = p && (p.getComponent("minecraft:health")?.currentValue ?? 1) <= 0;
    s.odd = !s.odd;   // a hopper takes its time: looked for every other tick
    if (!p?.isValid || dead || !boxOf(s.block) || far(s, p) || (away(s, p) && system.currentTick - s.left > HOLD) || (s.odd && hopperAt(s.block))) end(s, dead ? undefined : p);
    else if (s.dirty || system.currentTick >= s.next || touched(s, boxOf(s.block))) look(s, p);
  });
}
system.runInterval(tickTables, 1);

/** A table from before 0.45.0 has no slots: put it down again in the same place. */
export function renew(block, player) {
  if (boxOf(block)) return;
  const { location, dimension } = block;
  dimension.setBlockType(location, "minecraft:air");
  dimension.setBlockType(location, ARCANE_TABLE);
  renewed(player, block);
}
/** Before the game opens the table: may it? */
export function onUse(ev) {
  const { block, player } = ev;
  if (block.typeId !== ARCANE_TABLE || !boxOf(block)) return;
  if (player.isSneaking && ev.itemStack) return;   // the item is used, the table doesn't open
  const s = sessions.get(placeOf(block)), other = s && s.who !== player.id && s.left === undefined && world.getAllPlayers().find((p) => p.id === s.who && p.isValid && !far(s, p));
  const hopper = !other && hopperAt(block), first = ev.isFirstEvent !== false;
  if (other || hopper) { ev.cancel = true; if (first) system.run(() => refuse(player, "no", V.add(block.location, { x: 0.5, y: hopper ? -0.5 : 1.2, z: 0.5 }))); return; }   // someone else is at it, or the hopper under it has to go
  if (!first) return;
  system.run(() => attempt("arcane table", () => { const now = sessions.get(placeOf(block)); if (now && now.who !== player.id) end(now); open(block, player); }));
}
world.beforeEvents.playerInteractWithBlock.subscribe(onUse);
world.afterEvents.playerLeave.subscribe(({ playerId }) => { const s = [...sessions.values()].find((x) => x.who === playerId); if (s) attempt("arcane table", () => end(s)); });
export function onBag({ player, itemStack, slot }) {
  const s = sessionOf(player);
  if (!s) return;   // food/counter.js takes a picture away, whoever's it is
  if (!isGhost(itemStack)) { s.dirty = true; return; }   // your gear may have changed: look again in the next tick
  attempt("arcane table", () => { clearGhost(player, slot); press(player, s, itemStack, slot); look(s, player); });
}
world.afterEvents.playerInventoryItemChange.subscribe(onBag);
export const __test = { sessions, pieceOf, tok, sessionOf };
