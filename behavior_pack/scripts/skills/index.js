// The side skills and learning scrolls: this file only loads the parts and runs what repeats.
//   side.js       XP, levels, perks, and the list the stats screen shows
//   gather.js     Farming, Mining, Woodcutting (placed.js: blocks a player placed)
//   butchering.js what the Butcher Table tells
//   learn.js      which skills a player knows; worn.js the Worn Scroll; desk.js, desk_recipes.js, scribing_desk.js the Scribing Desk
//   fishing.js    Fishing: sees a catch by itself, there is no event for it (0.66.0)
import { system, world } from "@minecraft/server";
import { attempt } from "../engine/attempt.js";
import { tickGather } from "./gather.js";
import "./butchering.js";
import "./fishing.js";
import { catchUp, forgetLearned, learned } from "./learn.js";
import { forgetSide, ready, tellSide } from "./side.js";
import "./worn.js";
import "./scribing_desk.js";

ready("scribing");
ready("cooking");   // 0.31.0: food/kitchen.js gives its XP
system.runInterval(() => {
  for (const player of world.getAllPlayers()) attempt("side skills", () => { tellSide(player); tickGather(player); });
}, 20);
world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => {
  if (!initialSpawn) return;
  attempt("learned skills", () => learned(player));   // at once: a new player knows nothing yet
  system.runTimeout(() => { if (player.isValid) attempt("learned skills", () => catchUp(player)); }, 60);
});
world.afterEvents.playerLeave.subscribe(({ playerId }) => { forgetSide(playerId); forgetLearned(playerId); });
