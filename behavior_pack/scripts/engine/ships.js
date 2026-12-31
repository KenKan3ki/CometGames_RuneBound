// The Rune Plane, the Rune Airship and the Rune Raft. The game flies them (entities/rune_plane.json, rune_airship.json, made by tools/ships/build.py);
// this looks after who is aboard: a hint, and slow falling until you land when you get off in the air. The ships have no gravity,
// as the Sky Manta and the Happy Ghast don't, so an empty one is brought down here. Not the raft: it stays where you leave it,
// and you can stand on it (minecraft:is_collidable).
import { world } from "@minecraft/server";
import { slow, soft } from "./beasts.js";
import { notify } from "./notify.js";

export const SHIPS = new Set(["mcrpg:rune_plane", "mcrpg:rune_airship", "mcrpg:rune_raft"]);
const RAFT = "mcrpg:rune_raft";
const HEIGHT = "mcrpg:height", NEAR = 4;   // 0 on the ground, 1 less than NEAR blocks above it, 2 higher
const aboard = new Map();   // player id -> the kind of ship
let fleet = [];
const shipOf = (player) => { try { const e = player.getComponent("minecraft:riding")?.entityRidingOn; return SHIPS.has(e?.typeId) ? e : undefined; } catch { return undefined; } };

/** Every second, for each player. */
export function tickShips(player) {
  const ship = shipOf(player);
  if (!ship) {
    const was = aboard.get(player.id);
    if (!aboard.delete(player.id)) return;
    soft(player);
    notify(player, was === RAFT ? "§bIt stays here, and you can stand on it. §7Land it to pack it up." : "§7Crouch and use it with an empty hand to pack it up.");
    return;
  }
  slow(player);   // so the second before we see that you got off is soft too
  if (aboard.has(player.id)) return;
  aboard.set(player.id, ship.typeId);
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
    if (ship.getComponent("minecraft:rideable")?.getRiders().length) continue;
    if (ship.typeId === RAFT) {   // its solid box never turns, so the deck turns square to the blocks
      const yaw = ship.getRotation().y, by = Math.round(yaw / 90) * 90 - yaw;
      if (Math.abs(by) > 0.5) ship.setRotation({ x: 0, y: yaw + Math.max(-8, Math.min(8, by)) });
    } else if (!ship.isOnGround && gap > 0.05) ship.applyImpulse({ x: 0, y: -0.04, z: 0 });
  } catch { /* unloaded, or packed up */ }
}
