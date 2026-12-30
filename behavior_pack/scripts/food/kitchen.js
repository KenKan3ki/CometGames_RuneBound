// What the kitchen can make out of what, for the Kitchen Counter (counter.js) and nothing else.
import { bagOf as countAll, nameOf as itemName } from "../skills/desk.js";
import { creative, levelOf } from "../skills/side.js";
import { CHEESE_ITEM, MEALS } from "./meals.js";

/** Items that are the same thing to a cook. */
const SAME = { "minecraft:brown_egg": "minecraft:egg", "minecraft:blue_egg": "minecraft:egg" };
export const asFood = (id) => SAME[id] ?? id;
const NAMES = { "minecraft:cooked_beef": "Steak" };
export const nameOf = (id) => NAMES[id] ?? itemName(id);
/** Cheese is a dish like the others here: one milk bucket on its own. */
export const DISHES = [CHEESE_ITEM, ...MEALS];
export const dishOf = (id) => DISHES.find((d) => d.id === id);

/** What a player carries: Map(item id, number), with every egg counted as an egg. */
export function bagOf(player) {
  const bag = new Map();
  for (const [id, n] of countAll(player)) bag.set(asFood(id), (bag.get(asFood(id)) ?? 0) + n);
  return bag;
}
/** What a dish still misses: [[item id, how many more], ...]. */
export const missing = (dish, have) => dish.needs.map(([id, n]) => [id, n - (have.get(id) ?? 0)]).filter(([, n]) => n > 0);
export const knows = (player, dish) => creative(player) || levelOf(player, "cooking") >= dish.level;
/** The dish made of exactly these kinds of food (there may not be enough of them yet). */
export const matching = (have) => DISHES.find((d) => d.needs.length === have.size && d.needs.every(([id]) => have.has(id)));
/** How many times there's food for. */
export const timesOf = (dish, have) => Math.min(...dish.needs.map(([id, n]) => Math.floor((have.get(id) ?? 0) / n)));
