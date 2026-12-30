// The Ranger's hawk (mcrpg:hawk, made by tools/make_hawk.py).
// Only a Ranger can tame one (raw rabbit or chicken, the entity's own 1 in 4 chance). When it's tamed, the hawk
// remembers its Ranger, and each hit it lands gives them Focus (and job XP on hostile mobs). Both run only on the
// interaction and on the hawk's hits.
import { system, world } from "@minecraft/server";
import { classOf, gainRes } from "./classes.js";
import { isHelper } from "./config.js";
import { startHealth } from "./helper_growth.js";
import { hostile, jobXp } from "./levels.js";
import { notify } from "./notify.js";
import { refuse } from "./refuse.js";
import { isPlayer } from "./player.js";
import { st } from "./state.js";

export const HAWK = "mcrpg:hawk";
const HAWK_FOOD = new Set(["minecraft:rabbit", "minecraft:chicken"]);
const HAWK_OWNER = "mcrpg:owner";
export const isTamed = (e) => { try { return !!e.getComponent("minecraft:is_tamed"); } catch { return false; } };
/** Feeding a wild hawk (events/interact.js): stop anyone who isn't a Ranger, and remember whose hawk it becomes. */
export function onFeedHawk(ev) {
  const { player, target, itemStack } = ev;
  if (target?.typeId !== HAWK || !HAWK_FOOD.has(itemStack?.typeId) || isTamed(target)) return;
  if (classOf(player) !== "ranger") {
    ev.cancel = true;
    system.run(() => { if (player.isValid) refuse(player, "who"); });
    return;
  }
  const id = target.id;
  for (const wait of [2, 10]) system.runTimeout(() => {
    let h; try { h = world.getEntity(id); } catch { return; }
    if (!h?.isValid || !isTamed(h) || h.getDynamicProperty(HAWK_OWNER)) return;
    h.setDynamicProperty(HAWK_OWNER, player.id);
    if (!player.isValid) return;
    startHealth(player, h);   // as strong as your level
    notify(player, "§aThe hawk is yours. Hit or shoot a mob and it dives at it.", 80);
  }, wait);
}
/** A tamed hawk hit a mob (events/damage.js). */
export function hawkHit(hawk, mob) {
  if (!mob?.isValid || isPlayer(mob) || isHelper(mob?.typeId)) return;
  let ownerId; try { ownerId = hawk.getDynamicProperty(HAWK_OWNER); } catch { return; }
  const owner = ownerId && world.getAllPlayers().find((p) => p.id === ownerId);
  if (!owner || classOf(owner) !== "ranger") return;
  st(owner).lastCombat = system.currentTick;
  gainRes(owner, 3, "ranger");
  if (hostile(mob)) jobXp(owner, 1);
}
