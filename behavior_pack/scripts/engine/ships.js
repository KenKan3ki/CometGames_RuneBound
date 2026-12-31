// The Rune Plane and the Rune Airship. The game flies them (entities/rune_plane.json, rune_airship.json, made by tools/ships/build.py);
// this looks after who is aboard: a hint, and slow falling until you land when you get off in the air. It also starts and parks them by
// their riders (settleShip), next to the game's own on_rider_enter_event and on_rider_exit_event, so a missed event can't leave one stuck.
import { world } from "@minecraft/server";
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

/** Flying while somebody is aboard, parked (with gravity) when nobody is. A tag says which event it last got, so each one is sent once. */
export function settleShip(ship) {
  const riders = ship.getComponent("minecraft:rideable")?.getRiders().length ?? 0, want = riders > 0 ? "aloft" : "landed";
  if (ship.hasTag(`mcrpg_${want}`)) return;
  ship.triggerEvent(riders > 0 ? "mcrpg:take_off" : "mcrpg:park");
  ship.removeTag(`mcrpg_${riders > 0 ? "landed" : "aloft"}`); ship.addTag(`mcrpg_${want}`);
}
/** Every second, once: every ship in every dimension. */
export function tickShipsWorld() {
  for (const d of ["overworld", "nether", "the_end"]) {
    let ships = [];
    try { ships = world.getDimension(d).getEntities({ families: ["rune_ship"] }); } catch { continue; }
    for (const ship of ships) { try { settleShip(ship); } catch { /* unloaded */ } }
  }
}
