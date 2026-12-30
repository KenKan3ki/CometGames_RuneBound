// The Star Compass's needle turns toward your bed, like the vanilla compass turns toward the world spawn. The game can't animate an
// item's picture by script, so the needle is 16 items with one picture each (mcrpg:star_compass_00 = bed straight ahead, then clockwise),
// and the one you carry is swapped for the right one as you turn. mcrpg:star_compass (creative menu, chests) becomes one of them in your bag.
// The arm doesn't dip at a swap: the tag mcrpg:steady, in the pack's own copy of the swap_item animation.
import { ItemStack, system } from "@minecraft/server";
import { inventoryOf } from "./book.js";
import { st } from "./state.js";

const BASE = "mcrpg:star_compass", STEPS = 16, EVERY = 2;   // ticks between two looks
const idOf = (k) => `${BASE}_${String(k).padStart(2, "0")}`;
/** The trinket behind any of the needle items; other ids come back as they are. */
export const plainTrinket = (typeId) => (typeId?.startsWith(`${BASE}_`) ? BASE : typeId);

/** Where the bed is from here, in steps clockwise from straight ahead (3.4 = a bit past 3). undefined: no bed, or in another dimension. */
function bearing(player, bed) {
  if (!bed || (bed.dimension?.id ?? "minecraft:overworld").replace("minecraft:", "") !== player.dimension.id.replace("minecraft:", "")) return undefined;
  const yaw = Math.atan2(player.location.x - bed.x - 0.5, bed.z + 0.5 - player.location.z) * 180 / Math.PI;   // the game's yaw: 0 = +z, 90 = -x
  return (((yaw - player.getRotation().y) % 360 + 360) % 360) * STEPS / 360;
}
/** Every second (events/loops.js): which slots hold a compass, and where the bed is. */
export function findCompasses(player) {
  const inv = inventoryOf(player), slots = [];
  for (let i = 0; i < (inv?.size ?? 0); i++) if (plainTrinket(inv.getItem(i)?.typeId) === BASE) slots.push(i);
  st(player).compass = slots.length ? { slots, bed: player.getSpawnPoint() } : undefined;
}
/** Every tick: turn the needles. */
export function tickCompass(player) {
  const c = st(player).compass, now = system.currentTick;
  if (!c || now % EVERY) return;
  const at = bearing(player, c.bed);
  if (at === undefined && now % 4) return;
  const inv = inventoryOf(player);
  for (const slot of c.slots) {
    const stack = inv?.getItem(slot);
    if (plainTrinket(stack?.typeId) !== BASE) continue;   // moved since the last look
    const has = stack.typeId === BASE ? undefined : Number(stack.typeId.slice(-2));
    let k;
    if (at === undefined) k = slot === player.selectedSlotIndex ? (now / 4) % STEPS : has ?? 0;   // nothing to point at: it spins in your hand
    else {
      const off = has === undefined ? 99 : Math.abs(((at - has + STEPS * 1.5) % STEPS) - STEPS / 2);
      k = off < 0.6 ? has : Math.round(at) % STEPS;   // 0.6 and not 0.5: standing right between two steps, it doesn't flicker
    }
    if (k === has) continue;
    const next = new ItemStack(idOf(k), 1);
    next.setLore(stack.getLore()); next.nameTag = stack.nameTag;
    inv.setItem(slot, next);
  }
}
