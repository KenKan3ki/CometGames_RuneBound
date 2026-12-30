// Which picture goes with what, on the custom screens.
import { ACTIONS, WANDS } from "./config.js";
import { elemIcon } from "./codex.js";
import { get, iconPath } from "./registry.js";

/** An interface picture: ui("act_use"). book(): the ones on the pages. */
export const ui = (name) => `textures/spellbook/ui/${name}`;
export const book = (name) => `textures/spellbook/book/${name}`;
/** The dark version of a scroll, rune or seal: not found yet. */
export const dark = (id) => `textures/spellbook/dark/mcrpg_${id}`;
/** 0.16.0: a scroll shows its element dot; runes and seals keep their own picture. */
export const pic = (id) => (get(id)?.type === "spell" ? elemIcon(id) : iconPath(id));
export const actionOf = (id) => ACTIONS.find((a) => a.id === id);

/** A vanilla item's inventory picture (best guess from its id: Bedrock names a few differently). */
export function itemIcon(typeId) {
  // 0.19.0: worn armor and the origami set keep their pictures under the plain name (they showed the missing texture)
  const plain = /^(?:mcrpg:(\w+_(?:helmet|chestplate|leggings|boots))|origami:(\w+))$/.exec(typeId);
  if (plain) return `textures/items/${plain[1] ?? plain[2]}`;
  if (WANDS[typeId] || typeId.startsWith("mcrpg:")) return `textures/items/${typeId.replace(":", "_")}`;   // 0.10.0: daggers and the sceptre too
  // 0.15.0: the bow and crossbow have no plain textures/items/bow (it showed the missing-texture checkers)
  if (typeId === "minecraft:bow" || typeId === "minecraft:crossbow") return `textures/items/${typeId.slice(10)}_standby`;
  const name = typeId.replace(/^minecraft:/, "").replace(/^wooden_/, "wood_").replace(/^golden_/, "gold_");
  return `textures/items/${name}`;
}
