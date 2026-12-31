// The Rune Plane and the Rune Airship. The game flies them (entities/rune_plane.json, rune_airship.json, made by tools/ships/build.py);
// this looks after who is aboard: a hint, and slow falling until you land when you get off in the air. The ships have no gravity,
// as the Sky Manta and the Happy Ghast don't, so an empty one is brought down here.
import { world } from "@minecraft/server";
import { slow, soft } from "./beasts.js";
import { notify } from "./notify.js";

export const SHIPS = new Set(["mcrpg:rune_plane", "mcrpg:rune_airship"]);
const HEIGHT = "mcrpg:height", NEAR = 4;   // 0 on the ground, 1 less than NEAR blocks above it, 2 higher
const aboard = new Set();   // player ids
let fleet = [];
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

/** Every machine of a family in the loaded world. */
export const loaded = (family) => ["overworld", "nether", "the_end"].flatMap((d) => { try { return world.getDimension(d).getEntities({ families: [family] }); } catch { return []; } });
/** Every second. */
export function findShips() { fleet = loaded("rune_ship"); }
/** Every other tick: how high each one is, for its legs and Lift runes, and an empty one in the air sinks until it stands. */
export function tickFleet() {
  for (const ship of fleet) try {
    const { x, y, z } = ship.location, hit = ship.dimension.getBlockFromRay({ x, y: y + 0.1, z }, { x: 0, y: -1, z: 0 }, { includePassableBlocks: false, includeLiquidBlocks: true, maxDistance: NEAR });
    const gap = hit ? y - hit.block.location.y - hit.faceLocation.y : Infinity, height = ship.isOnGround || gap < 0.35 ? 0 : hit ? 1 : 2;
    if (ship.getProperty(HEIGHT) !== height) ship.setProperty(HEIGHT, height);
    if (!ship.isOnGround && gap > 0.05 && !ship.getComponent("minecraft:rideable")?.getRiders().length) ship.applyImpulse({ x: 0, y: -0.04, z: 0 });
  } catch { /* unloaded, or packed up */ }
}
