// Where Recall (spell) and Emergency Recall (seal) send you: your bed or respawn anchor, else the world spawn.
import { system, world } from "@minecraft/server";

/** Where "home" is: the player's bed/respawn anchor, or the world spawn. */
/** @param {import("@minecraft/server").Player} player */
export function homeOf(player) {
  const sp = player.getSpawnPoint?.();
  if (sp) return { loc: { x: sp.x + 0.5, y: sp.y, z: sp.z + 0.5 }, dimension: sp.dimension, exact: true };
  const ws = world.getDefaultSpawnLocation();
  return { loc: { x: ws.x + 0.5, y: ws.y, z: ws.z + 0.5 }, dimension: world.getDimension("overworld"), exact: ws.y > -64 && ws.y < 320 };
}

/** @param {import("@minecraft/server").Player} player */
export function teleportHome(player) {
  const h = homeOf(player);
  if (h.exact) { player.teleport(h.loc, { dimension: h.dimension }); return; }
  // World spawn without a known height: go high, then drop onto the top block once the chunk is loaded.
  player.teleport({ ...h.loc, y: 200 }, { dimension: h.dimension });
  player.addEffect("slow_falling", 200, { showParticles: false });
  system.runTimeout(() => {
    try {
      const top = h.dimension.getTopmostBlock({ x: h.loc.x, z: h.loc.z });
      if (top) player.teleport({ x: h.loc.x, y: top.location.y + 1, z: h.loc.z }, { dimension: h.dimension });
    } catch { /* chunk still loading: slow falling keeps them safe */ }
  }, 10);
}
