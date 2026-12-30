// What the food tells the rest of the add-on, so the side skills can give XP and perks without food knowing about them.
//   onFood("chop", (player, { animal, last, block }) => ...)   a chop on the Butcher Table; last = the animal is finished
//   onFood("press", (player, { animal }) => ...)               before a chop: return 1 for one more chop in the same press
//   onFood("harvest", (player, { crop, ripe, block }) => ...)  a Runebound crop broken by hand
// A listener can return a number: that many extra pieces for "chop", that many extra of the crop for "harvest".
const listeners = {};
export function onFood(what, fn) { (listeners[what] ??= []).push(fn); }
export function tell(what, player, info) {
  let extra = 0;
  for (const fn of listeners[what] ?? []) { try { extra += Number(fn(player, info)) || 0; } catch (e) { console.warn(`[runebound] food ${what}: ${e}`); } }
  return extra;
}
