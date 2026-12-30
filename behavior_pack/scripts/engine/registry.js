// Loads every spell, rune and seal from content/ and checks they're well formed.
import content from "../content/index.js";
import { KIND_NAME, NAMESPACE, TOOLS } from "./config.js";

/** The functions a seal can have (what each is for: seal_hooks.js). */
const SEAL_HOOKS = ["onHit", "onImbueHit", "onSpellHit", "onKill", "extraDamage", "onHurt", "onReaction", "onEffect", "onFalling", "onLowHealth", "onTick", "onCast", "afterChain"];
const byId = new Map();

for (const def of content) {
  const problems = validate(def);
  if (problems.length) { console.warn(`[spellbook] Skipping "${def?.id}": ${problems.join("; ")}`); continue; }
  byId.set(def.id, def);
}

/** Problems with one content definition (an empty list means it's fine). Bad entries are skipped at load
 *  with a [spellbook] warning in the content log. */
export function validate(def) {
  const p = [];
  if (!def || typeof def !== "object") return ["not an object"];
  if (!/^[a-z0-9_]+$/.test(def.id ?? "")) p.push("id must be lowercase letters, digits and _");
  if (def.id === "wand" || def.id?.startsWith("book_")) p.push("id is reserved");
  if (!["spell", "rune", "seal"].includes(def.type)) p.push("type must be spell, rune or seal");
  if (!def.name) p.push("missing name");
  if (!def.icon?.art16 && (def.icon?.art ? def.icon.art.length !== 8 || !def.icon.pal : !def.icon?.glyph || def.icon.glyph.length !== 8)) p.push("icon needs an 8-row glyph, an 8-row art with a pal, or art16");
  if (def.type === "spell") {
    if (!def.tools || !Object.keys(def.tools).length) p.push("spells need tools");
    for (const k of Object.keys(def.tools ?? {})) if (!TOOLS[k]) p.push(`unknown tool "${k}"`);
    if (def.only && !def.tools?.[def.only]) p.push(`signature spell needs tools.${def.only}`);
    if (!def.only && !def.tools?.other) p.push("universal spells need tools.other as the fallback");
  }
  if (def.type === "rune" && !["modifier", "flow"].includes(def.kind)) p.push('rune kind must be "modifier" or "flow"');
  if (def.type === "rune" && def.kind === "modifier" && !["modify", "onCast", "boost", "onDamage", "onHit", "onKill"].some((k) => typeof def[k] === "function"))
    p.push("modifier runes need modify() or one of the hooks in engine/runes.js");
  if (def.type === "spell" && !Array.isArray(def.shapes)) p.push('skills need shapes: ["shot"], so runes know what fits');
  if (def.type === "rune" && def.kind === "flow" && typeof def.run !== "function") p.push("flow runes need run()");
  if (def.type === "spell") {
    if (!KIND_NAME[def.kind]) p.push('skills need kind: "active", "strike", "guard" or "hybrid" (config.js)');
    if ((def.kind !== "active") !== def.charge > 0) p.push("charge: how much sets it off, for every kind but active (charge.js)");
    if ((def.kind === "strike" || def.kind === "guard") && def.cost != null) p.push("strike and guard skills have a charge, no cost");
  }
  if (def.type === "seal") {
    if (def.goesOn && !["weapon", "armor"].includes(def.goesOn)) p.push('goesOn must be "weapon" or "armor"');
    if (def.imbue && !def.mix && !(def.hit?.damage > 0 && def.burst?.damage > 0 && def.burst.look)) p.push("imbue seals need a hit and a burst");
    for (const k of Object.keys(def)) if (typeof def[k] === "function" && !SEAL_HOOKS.includes(k)) p.push(`seals have no ${k}()`);   // a typo would never run
  }
  return p;
}

// Lookups used everywhere: get(id) one definition, all() every one, typeIdOf(id) its item id (mcrpg:firebolt),
// iconPath(id) its item texture.
export const get = (id) => byId.get(id);
export const all = () => [...byId.values()];
export const typeIdOf = (id) => `${NAMESPACE}:${id}`;
export const iconPath = (id) => `textures/items/${NAMESPACE}_${id}`;
/** Catalog id for an item type id, or undefined if it isn't a spell/rune/seal. */
export function idOfType(typeId) {
  if (!typeId?.startsWith(NAMESPACE + ":")) return undefined;
  const id = typeId.slice(NAMESPACE.length + 1);
  return byId.has(id) ? id : undefined;
}
/** The Grimoire is the item mcrpg:book_apprentice (any mcrpg:book_* opens it). */
export const isBookType = (typeId) => !!typeId?.startsWith(`${NAMESPACE}:book_`);
/** The item's name: "Firebolt Scroll", "Homing Rune", "Echo Seal". */
export const itemName = (def) => `${def.name} ${def.type === "spell" ? "Scroll" : def.type === "rune" ? "Rune" : "Seal"}`;
/** The version of a spell used for a tool (falls back to tools.other). */
export const variantOf = (def, tool) => def.tools?.[tool] ?? def.tools?.other;
