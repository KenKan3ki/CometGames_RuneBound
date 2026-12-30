// CometGames: Runebound. This file only says what runs; each part lives in its own file:
//   events/    what the add-on does when something happens in the game (a click, a hit, a death...)
//   engine/    how things work: classes and their bars, casting, gear, levels, screens, the HUD
//   content/   the skills, runes and seals, one small file each
// Forked from SpellBook 0.22.0. Skills are bound to gear at the Arcane Table (engine/gear.js); the class you play is
// picked at the Class Table (engine/class_screen.js) and its resource lives in engine/classes.js.
import { system, world } from "@minecraft/server";
import "./engine/origami_tools.js";   // 0.18.0: John's Washi and Atlas tools till, flatten, strip and wear out
import "./events/right_click.js";
import "./events/bow.js";
import "./events/interact.js";
import "./events/melee.js";
import "./events/damage.js";
import "./events/life.js";
import "./food/butcher.js";     // the Butcher Table and its Cleaver
import "./food/carcass.js";     // what animals leave behind
import "./food/crops.js";       // the seven crops, and seeds in grass
import "./food/eating.js";      // 0.31.0: what a meal gives when you eat it
import "./food/counter.js";     // the Kitchen Counter: a furnace with four slots
// 0.55.0: Old Strawjack (a mini boss), the wild crow and the pitchfork he drops
import "./mobs/strawjack.js";
import "./mobs/crow.js";
import "./mobs/pitchfork.js";
import "./skills/index.js";   // 0.30.0: side skills, learning scrolls and the Scribing Desk
import { everySecond, everyTick } from "./events/loops.js";
import { startHudLoop } from "./engine/hud.js";
import { useSpellBookHud } from "./engine/hud_source.js";
import { stampLore } from "./engine/lore_stamp.js";

system.runInterval(everyTick, 1);
system.runInterval(everySecond, 20);
// Twice a second: the text under the names of the items you carry (0.23.0)
system.runInterval(() => {
  for (const player of world.getAllPlayers()) { try { stampLore(player); } catch (e) { console.warn(`[runebound] lore: ${e}`); } }
}, 10);
// The HUD: the character card, the slot, the bar and messages under the crosshair (resource_pack/ui/hud_screen.json)
useSpellBookHud();
startHudLoop();
