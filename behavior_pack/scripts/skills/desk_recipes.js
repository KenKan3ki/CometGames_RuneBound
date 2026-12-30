// What the Scribing Desk can make, for scribing_desk.js and nothing else. A recipe here is one of three things:
//   write     a scroll or rune: what desk.js says it costs
//   rewrite   one scroll into another one you know, for an ink sac (Rewrite, Scribing 20). You choose which one in the book
//   worn      three scrolls and a glow ink sac make a Worn Scroll (Master Scribe, Scribing 30)
import { CLASS, CLASSES, classOf } from "../engine/classes.js";
import { all, get, idOfType, typeIdOf } from "../engine/registry.js";
import { GLOW, INK, PARCHMENT, costOf } from "./desk.js";
import { learned } from "./learn.js";
import { has } from "./side.js";
import { WORN_SCROLL } from "./worn.js";

/** How many skills fit on a page of the book. */
export const PER_PAGE = 28;
export const defOf = (typeId) => { const id = idOfType(typeId); return id ? get(id) : undefined; };
export const isScroll = (typeId) => defOf(typeId)?.type === "spell";
const made = new Map();
/** Writing this skill or rune. */
export function writing(def) {
  if (!made.has(def.id)) made.set(def.id, { how: "write", def, needs: costOf(def) });
  return made.get(def.id);
}
export const WORN = { how: "worn", needs: [[GLOW, 1]], scrolls: 3 };
const rewriting = (def) => ({ how: "rewrite", def, needs: [[INK, 1]], scrolls: 1 });

/** The runes a player's class can use. */
export const runesFor = (player) => all().filter((d) => d.type === "rune" && d.recipe && (!d.cls || d.cls === classOf(player)));
/** Everything this player can write now. */
export function writable(player) {
  const know = learned(player);
  return [...all().filter((d) => d.type === "spell" && know.has(d.id)), ...(has(player, "rune_writer") ? runesFor(player) : [])].map(writing);
}
/** The book, one part after the other: [{ title, list }]. Your own class first, then every other class you know a skill of. Runes have a tab of their own. */
export function partsOf(player, tab) {
  const byLevel = (a, b) => (a.level ?? 1) - (b.level ?? 1) || a.name.localeCompare(b.name);
  if (tab === "rune") return [{ title: "Runes", list: runesFor(player).sort((a, b) => (b.cls ? 1 : 0) - (a.cls ? 1 : 0) || a.name.localeCompare(b.name)).map(writing) }];
  const know = learned(player), mine = classOf(player), of = (cls) => all().filter((d) => d.type === "spell" && d.cls === cls && know.has(d.id)).sort(byLevel).map(writing);
  return [{ title: mine ? CLASS[mine].name : "Scrolls", list: [...(mine ? of(mine) : []), WORN] },
    ...[{ title: "Every class", list: of(undefined) }, ...CLASSES.filter((c) => c.id !== mine).map((c) => ({ title: c.name, list: of(c.id) }))].filter((g) => g.list.length)];
}
/** Cut into pages. There's always one, even when it's empty. */
export function pagesOf(parts) {
  const out = [];
  for (const { title, list } of parts) for (let i = 0; i < list.length; i += PER_PAGE) out.push({ title, list: list.slice(i, i + PER_PAGE) });
  return out.length ? out : [{ title: parts[0].title, list: [] }];
}
const BASE = [PARCHMENT, INK, GLOW];
/** You have at least one of its ingredients. Parchment and ink alone don't count: every scroll takes them, so one parchment would show the whole book. */
export const started = (recipe, have) => (recipe === WORN ? scrollsIn(have) > 0 : recipe.needs.some(([id]) => !BASE.includes(id) && (have.get(id) ?? 0) > 0));

/** Two recipes are the same thing. */
export const keyOf = (r) => (r ? `${r.how} ${r.def?.id ?? ""}` : "");
/** What a recipe still misses: [[item id, how many more], ...]. Scrolls count apart: any scroll does. */
export const missing = (recipe, have) => recipe.needs.map(([id, n]) => [id, n - (have.get(id) ?? 0)]).filter(([, n]) => n > 0);
/** How many scrolls there are to use up: all of them, but not one that's already what you want. */
export const scrollsIn = (have, but) => [...have].reduce((n, [id, k]) => n + (isScroll(id) && defOf(id) !== but ? k : 0), 0);
export const timesOf = (recipe, have) => Math.min(...recipe.needs.map(([id, n]) => Math.floor((have.get(id) ?? 0) / n)), recipe.scrolls ? Math.floor(scrollsIn(have, recipe.def) / recipe.scrolls) : Infinity);

/** The recipe that is exactly what's inside. picked = the one chosen in the book: it wins when two take the same things in other amounts. */
export function matching(player, have, picked) {
  const kinds = [...have.keys()], loose = kinds.filter((id) => !isScroll(id));
  if (loose.length < kinds.length) {
    if (loose.length === 1 && loose[0] === GLOW) return WORN;
    if (picked?.def?.type === "spell" && loose.every((id) => id === INK) && scrollsIn(have, picked.def)) return rewriting(picked.def);
    return undefined;
  }
  const same = writable(player).filter((r) => r.needs.length === kinds.length && r.needs.every(([id]) => have.has(id)));
  if (same.length < 2) return same[0];
  if (same.some((r) => keyOf(r) === keyOf(picked))) return picked;
  const size = (r) => r.needs.reduce((n, [, k]) => n + k, 0), enough = same.filter((r) => timesOf(r, have) > 0).sort((a, b) => size(b) - size(a));
  return enough[0] ?? same.sort((a, b) => size(a) - size(b))[0];
}
export const typeOf = (r) => (r.def ? typeIdOf(r.def.id) : WORN_SCROLL);
export const nameOf = (r) => r.def?.name ?? "Worn Scroll";
/** The perk it takes, or nothing. */
export const perkOf = (r) => ({ rewrite: "rewrite", worn: "master_scribe" })[r.how] ?? (r.def.type === "rune" ? "rune_writer" : undefined);
