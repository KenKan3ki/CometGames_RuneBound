// The rules for scrolls, runes and seals on a piece of gear: what may go where, what does nothing there, and what a trigger costs.
// The Arcane Table (arcane_table.js) asks these before it saves a change.
import { chargeText } from "./charge.js";
import { CLASS, classOf, resMax, weaponClassOf } from "./classes.js";
import { units } from "./codex.js";
import { CHARGES, KIND_NAME, MAX_SCROLLS, MAX_STRIKES, actionLabel, kindGoes, scrollGoes } from "./config.js";
import { sealProduct } from "./mana.js";
import { get } from "./registry.js";
import { backIn, chainPrice, isSub, runeFits, runeForClass } from "./runes.js";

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
/** Why a scroll or rune can't go on this trigger, or undefined: its kind, a fifth scroll, a third Strike, or a rune you pay for in hearts where nothing is paid. */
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

/** Is this scroll a sub behind these slots? */
export const subHere = (before, def) => def?.type === "spell" && before.some((id) => id && isSub(def, get(id)));
/** Which slot holds a row's main scroll, if it has a sub (a scroll on its own is neither): the first with a sub behind it. -1: none. */
export const mainSlot = (slots) => slots.findIndex((id, i) => id && slots.some((x, k) => k > i && x && isSub(get(x), get(id))));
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

/** The class whose resource a piece spends: a held weapon its own class's (wand: mana, sword: actions), armor your active class's. */
const gearClass = (player, data) => (data.part === "hand" ? weaponClassOf(data.typeId) : classOf(player));

/** What a trigger costs, of what you can hold: { cost, max, text }. seals: the ones that count (sealsOf). */
export function priceOf(player, data, view, seals) {
  if (CHARGES[view]) return { cost: 0, max: 0, text: chargeText(data.binds[view].filter(Boolean), view, player) };   // 0.53.0: hits and armor charge up
  const cls = gearClass(player, data), max = resMax(player, cls, seals);
  const price = chainPrice(data.binds[view].filter(Boolean), { res: CLASS[cls]?.res, player, preview: true, held: data.typeId });
  const exact = price.cost * sealProduct(seals, "manaCostMult"), cost = Number.isInteger(exact * 2) ? exact : Math.round(exact);
  const text = `${cost > max ? "§4" : "§1"}${cost}§8 of ${Math.floor(max)}`;
  // the Fighter's runes and subs cost time, not actions: say how long until they're back
  const slow = cls === "fighter" && price.parts.some((p) => p.runes.length || p.sub);
  return { cost, max, text: slow ? `${text} · back in ${+backIn(price).toFixed(1)} s` : `${text} ${units(cls, max)}${price.health ? " + 1 heart" : ""}` };
}
