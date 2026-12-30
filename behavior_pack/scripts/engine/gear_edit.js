// Changing what's on a piece of gear from the weapon screen: put a scroll, rune or seal in, take it out, undo.
// Every change reads the gear and the bag again at the moment of the press. `st` is the screen's state (book_screen.js):
// st.ref the piece, st.view the open trigger (or "seals"), st.slotCount its slots, st.msg the line shown, st.undo the last change.
import { carriedItems, giveItem, takeItem } from "./book.js";
import { weaponClassOf } from "./classes.js";
import { loadGear, saveGear } from "./gear.js";
import { get } from "./registry.js";
import { CHARGES, KIND_NAME, MAX_SCROLLS, MAX_STRIKES, actionLabel, kindGoes, scrollGoes } from "./config.js";
import { SHAPE_NAME, idleRunes, isSub, runeFits, runeForClass } from "./runes.js";

const isModifier = (def) => def?.type === "rune" && def.kind === "modifier";
const isSkill = (id) => !!id && get(id)?.type === "spell";
/** The slots on screen: the open trigger's, or the seal sockets. */
export const openSlots = (data, st) => (st.view === "seals" ? data.seals : data.binds[st.view]);

/** Can this scroll, rune or seal go on this piece at all, or, for a scroll, on this trigger of it? */
export function fitsGear(def, data, action) {
  if (!def) return true;
  if (def.type === "seal") return !def.goesOn || (def.goesOn === "weapon") === (data.part === "hand");
  if (def.type === "spell" && !(action ? scrollGoes(def, action) : Object.keys(data.binds).some((a) => scrollGoes(def, a)))) return false;
  if (data.part !== "hand") return true;
  const cls = weaponClassOf(data.typeId);
  if (def.type === "spell") return def.cls === cls;
  return runeForClass(def, cls);   // general runes fit any weapon, class runes only their class's, element runes only casters'
}

const GOES = { active: "a button of your weapon", strike: "your weapon's hits", guard: "armor", hybrid: "a button of your weapon, or armor" };
/** Why a scroll or rune can't go on this trigger, or undefined: its kind, a fifth scroll of a class with subs, a third Strike, or a rune you pay for in hearts where nothing is paid. */
export function kindRefusal(def, data, action) {
  if (def.type === "rune") return def.costHealth && CHARGES[action] ? `${def.name} only works on a button` : undefined;
  if (def.type !== "spell") return undefined;
  if (!kindGoes(def.kind, action)) {
    const hits = def.kind === "strike" && Object.keys(data.binds).find((a) => CHARGES[a] === "hits");
    return hits ? `${def.name} is a Strike scroll: pick ${actionLabel(hits)}` : `${KIND_NAME[def.kind]} scrolls go on ${GOES[def.kind]}`;
  }
  if (!scrollGoes(def, action)) return `${def.name} goes on ${actionLabel(def.goes)}`;
  if (data.binds[action].filter((id) => id && isSub(def, get(id))).length >= MAX_SCROLLS) return `${MAX_SCROLLS} scrolls at most here, one main and ${MAX_SCROLLS - 1} subs`;
  const strikes = def.kind === "strike" ? Object.values(data.binds).flat().filter((id) => id && get(id)?.kind === "strike").length : 0;
  return strikes >= MAX_STRIKES ? `${MAX_STRIKES} Strike scrolls at most on a weapon` : undefined;
}

/** Why this can't go in the open trigger (or the sockets), or undefined if it can. */
function refusal(def, data, st) {
  if (def.type === "seal") {
    const imbued = def.imbue && data.seals.find((x) => x && get(x)?.imbue);
    if (imbued) return `§4One imbue seal per item.§r Take ${get(imbued).name} out first.`;
    if (data.seals.includes(def.id)) return `§4This already has ${def.name}.`;
  }
  const kind = st.view !== "seals" && kindRefusal(def, data, st.view);
  if (kind) return `§4${kind}.`;
  const wrongPlace = (def.type === "seal") !== (st.view === "seals") || !fitsGear(def, data);
  const free = openSlots(data, st).slice(0, st.slotCount ?? 0).some((id) => !id);
  return wrongPlace || !free ? "§4Every slot is full.§r Take one out first." : undefined;
}

/** Take the item from the bag and save the gear with it on. `change(data)` puts it there. Returns the saved data, or undefined. */
function place(player, st, b, def, change) {
  const before = snap(b.data);
  if (!takeItem(player, def.id)) { st.msg = "§4You no longer have that item."; return undefined; }
  change(b.data);
  if (def.bindsToOwner) { b.data.owner = player.id; b.data.ownerName = player.name; }   // an Owner Lock seal: only this player can use it
  if (!saveGear(player, st.ref, b.data)) { giveItem(player, def.id); return undefined; }
  st.undo = { before, took: [def.id], gave: [], label: `placing ${def.name}` };
  return b.data;
}

/** Put a carried scroll, rune or seal in the next free slot of the open trigger (or seal socket).
 * @param {import("@minecraft/server").Player} player */
export function addItem(player, st, id) {
  const b = loadGear(player, st.ref), def = get(id);
  if (!b || !def) return;
  if (isModifier(def) && st.view !== "seals" && !kindRefusal(def, b.data, st.view) && placeRune(player, st, b, def)) return;
  const no = refusal(def, b.data, st);
  if (no) { st.msg = no; return; }
  const at = openSlots(b.data, st).findIndex((x) => !x), data = place(player, st, b, def, (d) => { openSlots(d, st)[at] = id; });
  if (!data) return;
  st.msg = `§5Placed ${def.name}.`;
  if (def.type === "spell" && openSlots(data, st).slice(0, at).some((x) => x && isSub(def, get(x)))) st.msg = `§5Placed ${def.name} as a sub:§r half power, half price.`;
  const slots = openSlots(data, st);
  if (isModifier(def) && !slots.slice(at + 1).some(isSkill)) st.msg += " §8Add a skill after it.";
  const idle = def.type === "spell" ? idleRunes(slots.slice(0, at + 1)).filter((x) => x.skill === def) : [];
  if (idle.length) st.msg += ` §4${idle.map((x) => x.rune.name).join(" and ")} do${idle.length > 1 ? "" : "es"} nothing on it.`;
}

/**
 * 0.22.0: a rune changes the skill after it, so one press puts it right in front of the last skill here that it works on
 * (the others move over one slot). If there are skills but it works on none of them, it stays in the bag and we say why.
 * Returns false when there's no skill yet: then it goes in the next free slot, like a scroll.
 */
function placeRune(player, st, b, rune) {
  const arr = openSlots(b.data, st), n = st.slotCount ?? arr.length;
  const skills = arr.slice(0, n).map((id, i) => [i, id && get(id)]).filter(([, d]) => d?.type === "spell");
  if (!skills.length) return false;
  const at = skills.filter(([, d]) => runeFits(rune, d)).pop()?.[0];
  if (at === undefined) {
    const d = skills[skills.length - 1][1], kinds = (rune.fits ?? []).map((k) => SHAPE_NAME[k]);
    st.msg = `§4${rune.name} does nothing on ${d.name}.§8 It's for ${kinds.length > 1 ? `${kinds.slice(0, -1).join(", ")} and ${kinds[kinds.length - 1]}` : kinds[0] ?? "other skills"}.`;
    return true;
  }
  if (!arr.slice(0, n).some((id) => !id)) { st.msg = "§4Every slot is full.§r Take one out first."; return true; }
  const list = arr.slice(0, n).filter(Boolean), where = arr.slice(0, at).filter(Boolean).length;
  list.splice(where, 0, rune.id);
  const data = place(player, st, b, rune, (d) => { const to = openSlots(d, st); for (let i = 0; i < n; i++) to[i] = list[i] ?? null; });
  if (data) st.msg = `§5${rune.name} now changes ${get(list.slice(where + 1).find(isSkill)).name}.`;
  return true;
}

/** Take things out of the open slots (`at`: their places) and give them back. Returns { ids, dropped }, or undefined. */
function takeOut(player, st, at, label) {
  const b = loadGear(player, st.ref);
  if (!b) return undefined;
  const slots = openSlots(b.data, st), where = at(slots).filter((i) => slots[i]), ids = where.map((i) => slots[i]);
  if (!ids.length) return undefined;
  const before = snap(b.data);
  for (const i of where) slots[i] = null;
  if (ids.some((id) => get(id)?.bindsToOwner)) { delete b.data.owner; delete b.data.ownerName; }
  if (!saveGear(player, st.ref, b.data)) return undefined;
  const dropped = giveAll(player, ids);
  st.undo = { before, took: [], gave: ids, label: label(ids) };
  return { ids, dropped };
}

/** Give one slot's scroll, rune or seal back.
 * @param {import("@minecraft/server").Player} player */
export function retrieve(player, st, i) {
  const out = takeOut(player, st, () => [i], ([id]) => `retrieving ${get(id).name}`);
  if (out) st.msg = `§5${get(out.ids[0]).name} is back in your bag.${out.dropped ? " §4(Bag full: dropped.)" : ""}`;
}

/** Empty every slot on screen.
 * @param {import("@minecraft/server").Player} player */
export function retrieveAll(player, st) {
  const out = takeOut(player, st, (slots) => slots.map((_, i) => i), () => "retrieving all"), n = out?.ids.length;
  if (out) st.msg = `§5Took out ${n}.§r Undo puts ${n > 1 ? "them" : "it"} back.${out.dropped ? " §4(Bag full: dropped.)" : ""}`;
}

const snap = (data) => JSON.parse(JSON.stringify({ binds: data.binds, seals: data.seals, owner: data.owner ?? null, ownerName: data.ownerName ?? null }));
/** Returns true if any of them had to be dropped (bag full). */
const giveAll = (player, ids) => ids.map((id) => giveItem(player, id)).some(Boolean);

/** Put the gear back as it was before the last change, and swap the items back too.
 * @param {import("@minecraft/server").Player} player */
export function undo(player, st) {
  const u = st.undo;
  st.undo = null;
  const b = u && loadGear(player, st.ref);
  if (!b) return;
  const taken = [];
  for (const id of u.gave) {   // items the change handed you go back onto the gear
    if (takeItem(player, id)) { taken.push(id); continue; }
    giveAll(player, taken);
    st.msg = `§4Pick up ${get(id).name} again to undo.`;
    st.undo = u;
    return;
  }
  b.data.binds = u.before.binds;
  b.data.seals = u.before.seals;
  if (u.before.owner) { b.data.owner = u.before.owner; b.data.ownerName = u.before.ownerName; }
  else { delete b.data.owner; delete b.data.ownerName; }
  if (!saveGear(player, st.ref, b.data)) { giveAll(player, taken); st.msg = "§4Couldn't undo that."; return; }
  const dropped = giveAll(player, u.took);   // items the change used come back to you
  st.msg = `§5Undid ${u.label}.${dropped ? " §4(inventory full: dropped at your feet)" : ""}`;
}

/** What the player carries that can go in the open trigger or sockets: [[id, how many]...], skills first, then runes. */
export function carriedFor(player, data, st) {
  const order = { spell: 0, rune: 1, seal: 2 }, isSeals = st.view === "seals";
  return [...carriedItems(player)]
    .filter(([id]) => (get(id).type === "seal") === isSeals && fitsGear(get(id), data, isSeals ? undefined : st.view))
    .sort((x, y) => (order[get(x[0]).type] - order[get(y[0]).type]) || x[0].localeCompare(y[0]));
}
