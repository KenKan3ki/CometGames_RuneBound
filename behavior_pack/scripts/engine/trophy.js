// 0.65.0 The Trophy seal's count. Each kill is noted on the player at once, and moves onto the weapon itself (gear.js `kills`, also in its lore) when the
// fight is over: writing the held item can move it in the hand, and would stop a bow being drawn (wear.js has the same rule).
import { system } from "@minecraft/server";
import { gearAt, putBack, readGear, writeGear } from "./gear.js";
import { st } from "./state.js";

const KEY = "mcrpg:trophy";   // { gear id: kills not on the weapon yet }
const load = (player) => { try { return JSON.parse(String(player.getDynamicProperty(KEY) ?? "{}")) ?? {}; } catch { return {}; } };
const save = (player, d) => player.setDynamicProperty(KEY, Object.keys(d).length ? JSON.stringify(d) : undefined);

/** The kills the weapon in hand has counted. */
export function trophyKills(player) {
  const g = gearAt(player, "hand");
  return g ? (g.data.kills ?? 0) + (load(player)[g.id] ?? 0) : 0;
}
/** One more. Returns how many that makes. */
export function countTrophy(player) {
  const g = gearAt(player, "hand");
  if (!g?.id) return 0;
  const d = load(player);
  d[g.id] = (d[g.id] ?? 0) + 1;
  save(player, d);
  return (g.data.kills ?? 0) + d[g.id];
}
/** Every second (events/loops.js). g: a piece from equippedGear(), read in this same tick. */
export function keepTrophy(player, g) {
  const s = st(player);
  if (g.part !== "hand" || s.draw || s.xload || s.hold || system.currentTick - s.lastCombat < 60) return;
  const d = load(player), n = d[g.id];
  if (!n) return;
  const data = readGear(g.stack, g.part);
  data.kills = (data.kills ?? 0) + n;
  delete d[g.id];
  save(player, d);
  writeGear(g.stack, data);
  putBack(player, g);
}
