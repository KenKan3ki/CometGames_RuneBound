// A seal that makes its item wear out more slowly (Everlast, wearMult). The game says nothing when an item loses durability, so once a second
// (events/loops.js) part of what each piece lost since the last look is given back.
import { system } from "@minecraft/server";
import { putBack } from "./gear.js";
import { get } from "./registry.js";
import { st } from "./state.js";

/** g: a piece from equippedGear(), read in this same tick. */
export function slowWear(player, g) {
  const s = st(player), seen = (s.wear ??= new Map()), mult = g.data.seals.reduce((m, id) => m * (get(id)?.wearMult ?? 1), 1);
  if (mult === 1 || !g.id) { seen.delete(g.id); return; }
  let dur; try { dur = g.stack.getComponent("minecraft:durability"); } catch { return; }
  if (!dur) return;
  const was = seen.get(g.id);
  // new to us, or repaired: only what it loses from here on counts
  if (!was || dur.damage < was.damage) { seen.set(g.id, { damage: dur.damage, owed: was?.owed ?? 0 }); if (seen.size > 40) seen.delete(seen.keys().next().value); return; }
  was.owed += (dur.damage - was.damage) * (1 - mult);
  was.damage = dur.damage;
  const back = Math.floor(was.owed + 1e-6);
  if (back < 1) return;
  // Changing the held item can move it in the hand, and would stop a bow being drawn. So in a fight it waits for 5 points, unless the item is nearly gone.
  if (g.part === "hand" && (s.draw || s.xload || s.hold || (back < 5 && system.currentTick - s.lastCombat < 60 && dur.maxDurability - dur.damage > 20))) return;
  dur.damage -= back;
  was.damage -= back; was.owed -= back;
  putBack(player, g);
}
