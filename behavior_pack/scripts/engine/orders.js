// 0.43.0 What your summons and risen do (John, Dec 26: "I'd want the summons to have stages like a standby mode, a attack on sight mode, a
// only attack the enemy i hit mode"). One mode for all of a player's summons, saved on the player. Crouch and tap one of them with something in
// your hand (send_away.js), or press the Grimoire's "Summons" button.
//
// Who they fight is in their entity files (tools/summon_modes.py): one component group per mode, and one more of each that never picks a
// player, for when the other players are your party (party.js). This file only says which group each of them should have, and tells
// helper_hits.js, which every hit and shot made by script goes by, what the mode allows.
import { system } from "@minecraft/server";
import { notify } from "./notify.js";
import { partyOn } from "./party.js";
import { st } from "./state.js";

const KEY = "mcrpg:orders", POST_KEY = "mcrpg:post", EAGER = "mcrpg:eager";
export const ORDERS = {
  sight:   { name: "Attack on sight", short: "on sight", says: "They attack any monster near them." },
  hit:     { name: "Attack what I hit", short: "what I hit", says: "They only attack what you hit." },
  defend:  { name: "Defend", short: "defend", says: "They only attack what hurts you or them." },
  standby: { name: "Standby", short: "standby", says: "They stay where they are and don't fight." },
};
const LIST = Object.keys(ORDERS);
const COME = 40;   // blocks: farther than this from you, a summon on standby comes along (farther still and the game forgets it)

export function orderOf(player) {
  const s = st(player);
  if (!s.orders) { let v; try { v = player.getDynamicProperty(KEY); } catch { /* left */ } s.orders = ORDERS[v] ? v : "sight"; }
  return s.orders;
}
/** Called with (player, their helpers) when the player picks a mode (helper_hits.js, helper_fight.js). */
export const onOrder = [];
/** @param {any[]} helpers their summons and risen (entities) */
export function setOrder(player, order, helpers) {
  const s = st(player);
  s.orders = order; s.goFor = undefined;
  try { player.setDynamicProperty(KEY, order === "sight" ? undefined : order); } catch { /* left */ }
  for (const f of onOrder) f(player, helpers);
  for (const e of helpers) { try { e.setDynamicProperty(EAGER, undefined); } catch { /* gone */ } obey(player, e); }   // you're telling them now: standby holds everyone
}
/** The next mode, for all of them. */
export function nextOrder(player, helpers) {
  const o = LIST[(LIST.indexOf(orderOf(player)) + 1) % LIST.length];
  setOrder(player, o, helpers);
  const post = o !== "standby" && helpers.some(posted) ? " The ones on guard fight what comes close." : "";
  notify(player, `§aSummons: ${ORDERS[o].name}. §7${ORDERS[o].says}${post}`);
  return o;
}

const has = (e, key) => { try { return e.getDynamicProperty(key) !== undefined; } catch { return false; } };
const posted = (e) => has(e, POST_KEY);
/** The mode this one is in now. Command sends them at one mob whatever the mode; one on guard (Guard Spot) fights what comes near its spot;
 *  one that's only here for a short while (Twin Spirits, Last Guardian, Army of the Dead) was called to fight, so standby doesn't hold it. */
export function orderFor(player, e) {
  if (st(player).goFor) return "hit";
  const o = orderOf(player);
  if (o === "standby") return has(e, EAGER) ? "sight" : o;
  return posted(e) ? "sight" : o;
}
/** This summon fights on standby too. */
export function eager(e) { try { e.setDynamicProperty(EAGER, true); } catch { /* gone */ } }

const NEW = "new", MORTAL = "mcrpg:mortal";
const given = new Map();   // summon id -> what it was told last
/** Give it the group of its mode, if it hasn't got it yet. `again`: tell it once more (a summon that has just stood up). */
export function obey(player, e, again = false) {
  if (!e?.isValid) return;
  const order = orderFor(player, e), at = order === "standby" ? "" : posted(e) ? "guard" : "follow";
  const event = `mcrpg:orders_${order}${order !== "standby" && partyOn(player) ? "_peace" : ""}`, key = `${event} ${at}`;
  const was = given.get(e.id);
  if (!again && was === key) return;
  try {
    if (!was && !again) e.triggerEvent(MORTAL);   // back after a restart: a risen from before 0.43.0 has no timer of its own any more
    if (at && was !== NEW && (!was || was.includes("standby"))) e.triggerEvent("mcrpg:wake");
    e.triggerEvent(event);
    if (at) e.triggerEvent(`mcrpg:${at}`);
  } catch { return; }
  given.set(e.id, key);
  if (given.size > 300) given.delete(given.keys().next().value);
}
/** A new one: its mode at once, and again when it has stood up (its arriving group ends after 2.5 seconds and lets it walk). */
export function enlist(player, e) {
  given.set(e.id, NEW);
  obey(player, e);
  system.runTimeout(() => { if (e.isValid && player.isValid && orderFor(player, e) === "standby") obey(player, e, true); }, 70);
}

/** Command and Dark Command: all of them at this mob, whatever the mode; back to it when the mob is gone, or after 10 seconds. */
export function sendAt(player, mob, helpers) {
  st(player).goFor = { mob, until: system.currentTick + 200 };
  for (const e of helpers) obey(player, e);
}
const gone = (mob) => { try { return !mob.isValid || (mob.getComponent("minecraft:health")?.currentValue ?? 0) <= 0; } catch { return true; } };
/** Every second (events/loops.js). Also puts right the party switch, a summon the game had put away, and ones from before 0.43.0. */
export function tickOrders(player, helpers) {
  const s = st(player);
  if (s.goFor && (s.goFor.until <= system.currentTick || gone(s.goFor.mob))) s.goFor = undefined;
  let came = 0;
  for (const e of helpers) {
    obey(player, e);
    if (orderFor(player, e) !== "standby") continue;
    try {
      const a = e.location, b = player.location;
      if (e.dimension.id === player.dimension.id && Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) <= COME) continue;
      if (e.typeId === "mcrpg:rune_sentinel") continue;   // never moves: summons.js sends it away
      e.teleport(b, { dimension: player.dimension }); came++;
    } catch { /* gone */ }
  }
  if (came) notify(player, "§aToo far away: your summons on standby come along");
}
export const __test = { given };
