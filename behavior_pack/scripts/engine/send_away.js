// Runebound 0.20.0: call back a summon (John: "there should be a way to call back summons, like if you interact with them").
// Interact with your own minion or risen and it's sent away: the Summoner gets its bound mana back, the Necromancer its
// place. That takes an empty hand. 0.43.0: crouching with anything in your hand switches the mode of all your summons
// (orders.js) instead; without crouching nothing happens, so a click with the staff or scythe in a fight, a bite of food or a
// placed block is only that. The Sky Manta (0.48.0) is ridden with a tap, so sending it away takes an empty hand and crouching. Only the owner can. The entities have the same rules in their own interact component
// (tools/summon_modes.py), which gives the button on touch screens.
import { system } from "@minecraft/server";
import { MINIONS, dismiss, isMinion, minionsOf, OWNER_KEY, release as releaseMinion } from "./summons.js";
import { RISEN, crumble, isRisen, maxRisen, release as releaseRisen, risenOf } from "./necro.js";
import { nextOrder } from "./orders.js";
import { notify } from "./notify.js";
import { st } from "./state.js";

/** One press can send several events, and holding the button repeats them: each press sends one summon away. */
const PRESS = 8;
/** The click that sent a summon away doesn't also cast (main.js asks). */
export const justSentAway = (player) => system.currentTick - (st(player).sentAwayAt ?? -99) <= 4;

/** world.beforeEvents.playerInteractWithEntity: is this a send-away? If so the click does nothing else. */
export function onInteract(ev) {
  const { player, target, itemStack } = ev;
  if (!isMinion(target) && !isRisen(target)) return false;
  let owner; try { owner = target.getDynamicProperty(OWNER_KEY); } catch { return false; }
  const s = st(player), now = system.currentTick, ride = target.typeId === "mcrpg:sky_manta" && !player.isSneaking;
  if (ride) s.sentAwayAt = now;   // 0.48.0: a tap gets you on the Sky Manta, and doesn't cast
  if (ride || owner !== player.id || (itemStack && !player.isSneaking)) return false;
  ev.cancel = true;
  const again = now - (s.sentAwayAt ?? -99) <= PRESS;
  s.sentAwayAt = now;
  if (!again) system.run(() => { if (player.isValid) (itemStack ? switchMode : sendAway)(player, target); });
  return true;
}

/** All of a player's summons and risen. */
export const helpersOf = (player) => [...minionsOf(player), ...risenOf(player)].map((m) => m.entity);
function switchMode(player, e) {
  const standby = nextOrder(player, helpersOf(player)) === "standby";
  try { player.playSound(standby ? "note.bass" : "random.orb", { volume: 0.7, pitch: standby ? 0.9 : 1.4 }); if (e?.isValid) e.dimension.spawnParticle("minecraft:villager_happy", { x: e.location.x, y: e.location.y + 1.6, z: e.location.z }); } catch { /* no sound */ }
}
/** @param {import("@minecraft/server").Player} player */
export function sendAway(player, e) {
  if (!e?.isValid) return;
  try { player.dimension.playSound(isRisen(e) ? "mob.zombie.unfect" : "random.pop", e.location, { volume: 0.7, pitch: isRisen(e) ? 1.3 : 0.8 }); } catch { /* no sound */ }
  if (isRisen(e)) {
    const name = RISEN[e.typeId].name, left = releaseRisen(player, e.id);
    if (e.isValid) crumble({ entity: e });   // yours, but forgotten by the list
    notify(player, `§7${name} sent back. §b${left} of ${maxRisen(player)} §7risen left.`, 50);
    return;
  }
  const name = MINIONS[e.typeId].name, mana = releaseMinion(player, e.id);
  if (e.isValid) dismiss({ entity: e });
  notify(player, mana ? `§7${name} sent away. §a${mana} mana §7is free again.` : `§7${name} sent away`, 50);
}
