// Logs and ancient debris that a player placed: breaking them again gives no XP, and Timber leaves them alone.
// Saved in the world, a list for each 16 x 16 area: x and z inside it, and the height, in one number.
import { world } from "@minecraft/server";

const MOST = 4000;   // in one area; the oldest go first
const lists = new Map();
const areaOf = (dimension, l) => `mcrpg:placed:${dimension.id.replace("minecraft:", "")}:${Math.floor(l.x / 16)},${Math.floor(l.z / 16)}`;
const codeOf = (l) => (l.y + 128) * 256 + (((l.x % 16) + 16) % 16) * 16 + (((l.z % 16) + 16) % 16);
function load(area) {
  if (!lists.has(area)) {
    let list = []; try { list = JSON.parse(String(world.getDynamicProperty(area) ?? "[]")); } catch { /* start again */ }
    if (lists.size > 200) lists.clear();
    lists.set(area, new Set(list));
  }
  return lists.get(area);
}
function save(area, set) { try { world.setDynamicProperty(area, set.size ? JSON.stringify([...set]) : undefined); } catch { /* full */ } }

export function markPlaced(dimension, l) {
  const area = areaOf(dimension, l), set = load(area);
  set.add(codeOf(l));
  while (set.size > MOST) set.delete(set.values().next().value);
  save(area, set);
}
export const wasPlaced = (dimension, l) => load(areaOf(dimension, l)).has(codeOf(l));
export function forgetPlaced(dimension, l) {
  const area = areaOf(dimension, l), set = load(area);
  if (set.delete(codeOf(l))) save(area, set);
}
