// 0.71.0 The Rune Plane and the Rune Airship. The game flies them (entities/rune_plane.json, rune_airship.json, made by tools/ships/build.py);
// this only looks after who is aboard: a hint, and slow falling until you land when you get off in the air.
import { slow, soft } from "./beasts.js";
import { notify } from "./notify.js";

export const SHIPS = new Set(["mcrpg:rune_plane", "mcrpg:rune_airship"]);
const aboard = new Set();   // player ids
const shipOf = (player) => { try { const e = player.getComponent("minecraft:riding")?.entityRidingOn; return SHIPS.has(e?.typeId) ? e : undefined; } catch { return undefined; } };

/** Every second, for each player. */
export function tickShips(player) {
  const ship = shipOf(player);
  if (!ship) {
    if (!aboard.delete(player.id)) return;
    soft(player);
    notify(player, "§7Crouch and use it with an empty hand to pack it up.");
    return;
  }
  slow(player);   // so the second before we see that you got off is soft too
  if (aboard.has(player.id)) return;
  aboard.add(player.id);
  if (ship.getComponent("minecraft:rideable")?.getRiders()[0]?.id === player.id) notify(player, "§bLook where you want to fly. §7Jump takes you up.");
}
