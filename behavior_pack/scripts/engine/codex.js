// 0.16.0: what the collection and the spell pages show about each scroll beyond its text: its element
// (a coloured dot on its picture), how rare it is.
import { resOf, unitName } from "./classes.js";
import { all, get } from "./registry.js";

// Runebound: each skill file says its own element (def.element); Fighter techniques have none.
export const ELEMENT_NAME = {
  arcane: "Arcane", fire: "Fire", frost: "Frost", storm: "Storm", earth: "Earth", water: "Water", wind: "Wind",
  nature: "Nature", holy: "Holy", shadow: "Shadow", poison: "Poison", void: "Void", ender: "Ender",
};
/** A spell's element id, or undefined for runes and seals. */
export const elementOf = (id) => get(id)?.element;
/** The skill's picture with its element dot (tools/make_content.py draws them; plain icon when it has no element). */
export const elemIcon = (id) => (get(id)?.element ? `textures/spellbook/elem/${id}` : `textures/items/mcrpg_${id}`);
/** The bar texture for "got of of" (Found, XP). */
export const progressBar = (got, of) => `textures/spellbook/bars/prog_${of ? Math.round((20 * got) / of) : 0}`;

/** Rarity by mana cost: cheap scrolls turn up often, the big ones are rare. Colours read on parchment. */
export function rarityOf(def) {
  if (!def || def.type === "seal") return undefined;
  const c = def.type === "rune" ? (def.costShare ?? 0.25) * 20 : def.cost ?? (def.charge ?? 0) * 4;   // runes: by the share they add; Strike and Guard: by how much sets them off
  const tiers = def.type === "spell" ? [14, 24, 35] : [6, 12, 20];
  const k = c <= tiers[0] ? 0 : c <= tiers[1] ? 1 : c <= tiers[2] ? 2 : 3;
  return [{ name: "Common", color: "§8" }, { name: "Rare", color: "§1" }, { name: "Epic", color: "§5" }, { name: "Legendary", color: "§4" }][k];
}

/** "mana" / "actions": a class resource's unit, in the plural unless n is 1. */
export const units = (cls, n = 2) => unitName(resOf(cls).unit, n);
/** The unit a scroll's cost is in. */
export const defUnits = (def, n = 2) => (def?.cls ? units(def.cls, n) : "mana");
/** 0.15.1: what a skill costs, in words. Strike and Guard scrolls pay in hits, or in what you go through (charge.js). Songs cost a little to start; Finale spends all you have. */
export const costLabel = (def) => def.costText ?? (def.kind === "strike" ? `${def.charge} hits` : def.kind === "guard" ? "on armor" : undefined) ?? (def.song ? `${def.song.start} ${defUnits(def, def.song.start)} to start`
  : `${def.cost ?? 0} ${defUnits(def, def.cost ?? 0)}`);

/** The line one tool's version of a spell shows (the same text the page used to list). */
export const toolText = (def, tool) => def.tools?.[tool]?.text ?? "";

/** Runes whose write-up names this spell: "works well with". */
export function pairsWith(def) {
  if (def?.type !== "spell") return [];
  const name = def.name.toLowerCase();
  return all().filter((r) => r.type === "rune" && (r.details ?? []).some((t) => t.toLowerCase().includes(name))).map((r) => r.name);
}
