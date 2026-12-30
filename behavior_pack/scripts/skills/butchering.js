// Butchering: XP for every finished animal, and more from it. The Butcher Table (food/butcher.js) tells each chop:
//   { animal, last, block }   animal.chops: what each chop gives, big animals have several
import { newItem } from "../engine/lore.js";
import { onFood } from "../food/signals.js";
import { creative, gain, has, lucky, ready } from "./side.js";

const BIG = 2;   // more chops than this: a big animal
export const isBig = (animal) => animal.chops.length > BIG;
const pop = (block, typeId, n) => { try { block.dimension.spawnItem(newItem(typeId, n), { x: block.location.x + 0.5, y: block.location.y + 1.15, z: block.location.z + 0.5 }); } catch { /* unloaded */ } };

onFood("chop", (player, { animal, last, block }) => {
  if (!last || creative(player)) return 0;
  const big = isBig(animal), hidden = has(player, "nose_to_tail"), prime = has(player, "prime_cut");
  if (block && big && hidden) { pop(block, "minecraft:leather", 1); pop(block, "minecraft:bone", 1); }
  if (block && big && prime) pop(block, ...animal.chops[0][0].slice(0, 1), 1);   // the first chop gives the best cut
  const more = lucky(player, "butchering") ? 1 : 0;
  gain(player, "butchering", big ? 40 : 12);
  return more;
});
/** Clean Cut: one press of the Cleaver chops a big animal twice. */
onFood("press", (player, { animal }) => (isBig(animal) && has(player, "clean_cut") ? 1 : 0));
ready("butchering");
