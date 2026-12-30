// What the Rogue's Pickpocket can take. Scripts can't read a mob's own loot in this version, so it's a list by hand: small things only.
// [item, how often (weight), least, most]
import { hostile } from "./levels.js";

const BONES = [["minecraft:bone", 5, 1, 2], ["minecraft:arrow", 4, 1, 4], ["minecraft:iron_nugget", 2, 1, 3]];
const ZOMBIE = [["minecraft:rotten_flesh", 4, 1, 2], ["minecraft:iron_nugget", 4, 1, 4], ["minecraft:carrot", 1, 1, 1], ["minecraft:potato", 1, 1, 1], ["minecraft:gold_nugget", 1, 1, 2]];
const VILLAGER = [["minecraft:emerald", 2, 1, 1], ["minecraft:bread", 5, 1, 2], ["minecraft:wheat_seeds", 3, 1, 4], ["minecraft:paper", 3, 1, 2]];
const ILLAGER = [["minecraft:emerald", 3, 1, 1], ["minecraft:arrow", 4, 1, 4], ["minecraft:gold_nugget", 3, 1, 4]];
const PIGLIN = [["minecraft:gold_nugget", 6, 2, 5], ["minecraft:gold_ingot", 1, 1, 1], ["minecraft:string", 2, 1, 2]];
const SPIDER = [["minecraft:string", 6, 1, 2], ["minecraft:spider_eye", 2, 1, 1]];
export const POCKETS = {
  "minecraft:zombie": ZOMBIE, "minecraft:husk": ZOMBIE, "minecraft:zombie_villager_v2": ZOMBIE, "minecraft:zombie_villager": ZOMBIE,
  "minecraft:drowned": [["minecraft:rotten_flesh", 4, 1, 2], ["minecraft:copper_ingot", 3, 1, 2], ["minecraft:kelp", 3, 1, 3], ["minecraft:nautilus_shell", 1, 1, 1]],
  "minecraft:skeleton": BONES, "minecraft:stray": BONES, "minecraft:bogged": BONES, "minecraft:parched": BONES,
  "minecraft:wither_skeleton": [["minecraft:coal", 5, 1, 2], ["minecraft:bone", 4, 1, 2]],
  "minecraft:spider": SPIDER, "minecraft:cave_spider": SPIDER,
  "minecraft:creeper": [["minecraft:gunpowder", 1, 1, 2]],
  "minecraft:witch": [["minecraft:glass_bottle", 3, 1, 2], ["minecraft:redstone", 3, 1, 3], ["minecraft:glowstone_dust", 3, 1, 2], ["minecraft:sugar", 3, 1, 3]],
  "minecraft:enderman": [["minecraft:ender_pearl", 1, 1, 1]],
  "minecraft:villager_v2": VILLAGER, "minecraft:villager": VILLAGER, "minecraft:wandering_trader": VILLAGER,
  "minecraft:pillager": ILLAGER, "minecraft:vindicator": ILLAGER, "minecraft:evocation_illager": ILLAGER,
  "minecraft:piglin": PIGLIN, "minecraft:piglin_brute": PIGLIN, "minecraft:zombie_pigman": PIGLIN,
  "minecraft:blaze": [["minecraft:blaze_powder", 1, 1, 1]],
  "minecraft:slime": [["minecraft:slime_ball", 1, 1, 2]], "minecraft:magma_cube": [["minecraft:magma_cream", 1, 1, 1]],
};
const MONSTER = [["minecraft:iron_nugget", 4, 1, 3], ["minecraft:gold_nugget", 2, 1, 2], ["minecraft:flint", 2, 1, 1]];
/** What you find on this mob: { item, count }, or undefined for one without pockets (a cow, a wolf). */
export function pocketOf(mob) {
  const list = POCKETS[mob?.typeId] ?? (hostile(mob) ? MONSTER : undefined);
  if (!list) return undefined;
  let r = Math.random() * list.reduce((t, x) => t + x[1], 0);
  for (const [item, w, lo, hi] of list) { r -= w; if (r < 0) return { item, count: lo + Math.floor(Math.random() * (hi - lo + 1)) }; }
  return undefined;
}
