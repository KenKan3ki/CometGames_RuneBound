// The Scribing Desk: what a copy costs, the names of the items, and what a player carries of them. desk_recipes.js finds the recipe, scribing_desk.js is the block.
//   a scroll   the skill's own recipe with parchment in place of paper, plus an ink sac (a glow ink sac above level 20)
//   a rune     its recipe without the amethyst shard (Rune Writer, Scribing 10)
//   rewrite    a scroll you carry becomes another one you know, for an ink sac (Rewrite, Scribing 20)
//   three scrolls and a glow ink sac make a Worn Scroll (Master Scribe, Scribing 30)
import { inventoryOf } from "../engine/book.js";
import { PARCHMENT, WORN_SCROLL } from "./worn.js";

const PAPER = "minecraft:paper", INK = "minecraft:ink_sac", GLOW = "minecraft:glow_ink_sac", SHARD = "minecraft:amethyst_shard";
const GLOW_ABOVE = 20;
/** The Summoner's loot scrolls have no recipe; this is what a copy of each takes. */
const LOOT_COST = {
  summon_imp: ["minecraft:blaze_powder", "minecraft:magma_cream"], summon_sprite: ["minecraft:blue_ice", "minecraft:prismarine_crystals"],
  thorn_guardian: ["minecraft:moss_block", "minecraft:vine"], rune_sentinel: [SHARD, "minecraft:echo_shard"],
};
function count(ids) { const m = new Map(); for (const id of ids) m.set(id, (m.get(id) ?? 0) + 1); return [...m]; }
const costs = new Map();
/** What writing one takes: [[item id, how many], ...], parchment and ink first. */
export function costOf(def) {
  if (!costs.has(def.id)) {
    const own = def.recipe ?? LOOT_COST[def.id] ?? [];
    costs.set(def.id, count(def.type === "rune" ? own.filter((x) => x !== SHARD)
      : [PARCHMENT, LOOT_COST[def.id] || (def.level ?? 1) > GLOW_ABOVE ? GLOW : INK, ...own.filter((x) => x !== PAPER)]));
  }
  return costs.get(def.id);
}

const NAMES = { [PARCHMENT]: "Parchment", [WORN_SCROLL]: "Worn Scroll", "minecraft:glistering_melon_slice": "Glistering melon", "minecraft:fermented_spider_eye": "Fermented eye", "minecraft:prismarine_crystals": "Prism. crystals",
  "minecraft:prismarine_shard": "Prism. shard", "minecraft:mossy_cobblestone": "Mossy cobble", "minecraft:pointed_dripstone": "Dripstone", "minecraft:glowstone_dust": "Glowstone", "minecraft:firework_rocket": "Firework", "minecraft:beef": "Raw beef", "minecraft:porkchop": "Raw porkchop" };
/** "Lapis lazuli". Short, so a few of them fit on a line. */
export const nameOf = (id) => NAMES[id] ?? id.replace(/^\w+:/, "").replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
/** Only plain items are used up: nothing enchanted or named. */
export function plain(stack) { try { return !stack.nameTag && !stack.getComponent("minecraft:enchantable")?.getEnchantments()?.length; } catch { return !stack.nameTag; } }
/** How many of each item the player carries: Map(item id, number). */
export function bagOf(player) {
  const inv = inventoryOf(player), m = new Map();
  for (let i = 0; inv && i < inv.size; i++) { const s = inv.getItem(i); if (s && plain(s)) m.set(s.typeId, (m.get(s.typeId) ?? 0) + s.amount); }
  return m;
}
export { GLOW, INK, PARCHMENT };
