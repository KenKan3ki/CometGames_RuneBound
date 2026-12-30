// Who is on your side (John, Dec 25: "make a easy check to see if the player is in your party or not"). Every spell, rune, song and trinket
// asks here: party members are never hit and get your heals and shields, everyone else is a target.
//
// Parties don't exist yet. Until they do there's one switch per player, in the Grimoire: on = every other player counts as your party.
// When parties come, change inPartyId() and nothing else.
import { world } from "@minecraft/server";
import { isPlayer } from "./player.js";
import { st } from "./state.js";

const KEY = "mcrpg:party";
/** The switch: do other players count as this player's party? Saved on the player, off at first. */
export function partyOn(player) {
  const s = st(player);
  if (s.party === undefined) { try { s.party = player.getDynamicProperty(KEY) === true; } catch { return false; } }
  return s.party;
}
export function setParty(player, on) {
  st(player).party = on;
  try { player.setDynamicProperty(KEY, on || undefined); } catch { /* left */ }
}

/** Is the player with this id in `player`'s party? You always are. */
export const inPartyId = (player, id) => id === player.id || partyOn(player);
export const inParty = (player, other) => isPlayer(other) && inPartyId(player, other.id);

/** May `player`'s spells hit this other player? Not a party member, nobody in creative or spectator, and nobody in a world with PvP off. */
export function mayHit(player, other) {
  if (inPartyId(player, other.id)) return false;
  try { if (world.gameRules?.pvp === false) return false; } catch { /* unknown: on */ }
  try { return !/creative|spectator/i.test(String(other.getGameMode())); } catch { return false; }
}
/** Does this pet, minion or risen belong to a party member of `player`? (Your own: ctx.isMyPet.) */
export function partyPet(player, e) {
  if (!partyOn(player)) return false;
  let id; try { id = e.getDynamicProperty("mcrpg:owner"); } catch { /* gone */ }
  if (typeof id !== "string") { try { id = e.getComponent("minecraft:tameable")?.tamedToPlayerId; } catch { return false; } }
  return typeof id === "string" && inPartyId(player, id);
}
