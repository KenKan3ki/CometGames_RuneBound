// Gleaner: what a kill drops goes straight into the bag. The game doesn't say which items a mob dropped, so these are the items that appeared
// where it died, as it died. Items that were already lying there stay.
import { system } from "@minecraft/server";
import { attempt } from "./attempt.js";
import { fallenNear } from "./moments.js";

const AFTER = [2, 6];   // ticks after the death: some drops come a moment later
const NEAR = 1.5;       // blocks from where it stood
let fresh = [];         // items that just appeared: { item, at, loc, dim }

/** An item appeared in the world (events/life.js). */
export function noteDrop(item) {
  const now = system.currentTick;
  if (fresh.length && now - fresh[0].at > 10) fresh = fresh.filter((f) => now - f.at <= 10);
  fresh.push({ item, at: now, loc: { ...item.location }, dim: item.dimension.id });
}

export function bagDrops(player, mob) {
  const at = system.currentTick, loc = { ...mob.location }, dim = mob.dimension;
  for (const t of AFTER) system.runTimeout(() => attempt("gleaner", () => collect(player, dim, loc, at)), t);
}
function collect(player, dim, loc, at) {
  if (!player.isValid) return;
  const fell = fallenNear(dim, loc, 6);
  if (fell && fell.at >= at - 10) return;   // a player died right here: those are their things
  const bag = player.getComponent("minecraft:inventory")?.container;
  let any = false;
  for (const f of fresh) {
    if (!bag || f.dim !== dim.id || f.at < at - 1 || Math.abs(f.loc.y - loc.y) > 2.5 || Math.hypot(f.loc.x - loc.x, f.loc.z - loc.z) > NEAR || !f.item.isValid) continue;
    const stack = f.item.getComponent("minecraft:item")?.itemStack;
    if (!stack || stack.typeId.endsWith("_sigil")) continue;   // a boss gives each player near it their own sigil
    f.item.remove();   // first, so it can't be there twice
    let left = stack;
    try { left = bag.addItem(stack); } catch { /* it goes back on the ground */ }
    if (left) dim.spawnItem(left, loc); else any = true;
  }
  if (any) player.playSound("random.pop", { volume: 0.4 });
}
