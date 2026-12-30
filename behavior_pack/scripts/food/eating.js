// Eating a meal: its effect starts, the bowl comes back, and a line says what it gives.
import { ItemStack, system, world } from "@minecraft/server";
import { attempt } from "../engine/attempt.js";
import { inventoryOf } from "../engine/book.js";
import { classOf, tickPassives } from "../engine/classes.js";
import { notify } from "../engine/notify.js";
import { isPlayer } from "../engine/player.js";
import { creative, has, levelOf } from "../skills/side.js";
import { forgetMeals, endMeals, hasMeal, startMeal, tickMeals } from "./meal_effect.js";
import { KINDS, MEAL, clock, inBowl, secondsOf } from "./meals.js";

/** What a kind of meal gives this player. A bowl does something else for the two classes whose bar doesn't fill bit by bit. */
export function givesText(player, kind) {
  const cls = kind === "bowl" ? classOf(player) : undefined;
  return cls === "summoner" ? "10 more mana to bind minions" : cls === "necromancer" ? "a free soul every 3 seconds" : KINDS[kind].gives;
}
const OVER = { bowl: "The bowl meal wore off", plate: "The plate meal wore off", sweet: "The sweet meal wore off" };
const upper = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Give an item, or drop it at their feet if the bag is full. */
export function handOver(player, stack) {
  const left = inventoryOf(player)?.addItem(stack);
  if (left) player.dimension.spawnItem(left, player.location);
}
export function ate(player, typeId) {
  const meal = MEAL[typeId];
  if (!meal) return;
  if (inBowl(meal) && !creative(player)) handOver(player, new ItemStack("minecraft:bowl", 1));
  const seconds = secondsOf(meal, levelOf(player, "cooking"));
  if (!seconds) return;
  const hearts = meal.kind === "plate" && !hasMeal(player, "plate");
  startMeal(player, meal.kind, seconds, has(player, "second_helping") ? 2 : 1);
  tickPassives(player);   // hearts at once, or gone if this meal took a plate's place
  if (hearts) system.runTimeout(() => attempt("meal hearts", () => { const h = player.getComponent("minecraft:health"); h.setCurrentValue(Math.min(h.effectiveMax, h.currentValue + 4)); }), 2);   // the new hearts are full
  notify(player, `§e${upper(givesText(player, meal.kind))} §7for ${clock(seconds)}`);
}

world.afterEvents.itemCompleteUse.subscribe(({ source, itemStack }) => { if (isPlayer(source)) attempt("meal", () => ate(source, itemStack?.typeId)); });
system.runInterval(() => {
  for (const player of world.getAllPlayers()) attempt("meals", () => { for (const kind of tickMeals(player)) notify(player, `§7${OVER[kind]}`); });
}, 20);
world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => { if (!initialSpawn) attempt("meals", () => endMeals(player)); });   // like the game's own effects: gone when you die
world.afterEvents.playerLeave.subscribe(({ playerId }) => forgetMeals(playerId));
