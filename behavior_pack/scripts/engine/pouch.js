// The Trinket Pouch: one item that holds up to three reusable trinkets. Right-click uses the picked one, crouch + right-click picks the next.
// It's a bundle that John fills by hand in the bag screen (three trinkets of 16 in a limit of 48). That screen counts an item that doesn't stack as a full 64, unless
// it's a storage item itself: so every trinket is one, with a weight of 16 and nothing that could go in (tried on his PS5, test pack 1.1.3). Its trinkets are real items with their own charges; charges.js reads and fills them in here too.
// The pick is kept on the player and not on the pouch: writing an item you hold makes it bob.
import { ItemStack } from "@minecraft/server";
import { plainTrinket } from "./compass.js";

export const POUCH = "mcrpg:trinket_pouch", PLACES = 3;
const PICK = "mcrpg:pouch_pick";

/** The items inside this pouch, in order. [] for anything else.
 * @param {import("@minecraft/server").ItemStack | undefined} stack @returns {import("@minecraft/server").ItemStack[]} */
export function inside(stack) {
  if (stack?.typeId !== POUCH) return [];
  const box = stack.getComponent("minecraft:inventory")?.container, out = [];
  for (let i = 0; i < (box?.size ?? 0); i++) { const it = box.getItem(i); if (it) out.push(it); }
  return out;
}
const contents = (list) => list.map((x) => `${x.typeId} ${x.amount}`).sort().join();
/** This pouch with exactly these inside, or undefined when they don't all go in (then keep the old one). It looks inside afterwards and doesn't go by what addItem
 *  answers: on John's PS5 (Dec 30) every charm was in, and my test, which went by the answer, still counted 0. */
export function refilled(stack, list) {
  const want = contents(list), next = new ItemStack(POUCH, 1);
  try {
    const box = next.getComponent("minecraft:inventory")?.container;
    for (const it of list) box?.addItem(it);   // not setItem: a new bundle has no slots yet
    if (contents(inside(next)) === want) { next.nameTag = stack.nameTag; next.setLore(stack.getLore()); return next; }
  } catch { /* the other way */ }
  try {
    const box = stack.getComponent("minecraft:inventory")?.container, at = [];
    for (let i = 0; i < (box?.size ?? 0); i++) if (box.getItem(i)) at.push(i);
    at.forEach((i, k) => box.setItem(i, list[k]));
    if (contents(inside(stack)) === want) return stack;
  } catch { /* neither */ }
  console.warn("[runebound] trinket pouch: couldn't write what's inside");
  return undefined;
}
/** The kinds inside, each once (two of a kind share their charges), and the one you'd use now. A trinket that works by itself is never picked. */
export function lookInside(player, stack, trinkets) {
  const items = inside(stack), kinds = [...new Set(items.map((x) => plainTrinket(x.typeId)))].filter((id) => trinkets[id]), usable = kinds.filter((id) => !trinkets[id].passive);
  const was = player.getDynamicProperty(PICK);
  return { kinds, usable, pick: usable.includes(was) ? was : usable[0], free: Math.max(0, PLACES - items.reduce((n, x) => n + x.amount, 0)) };
}
/** Pick the next usable one. Returns false if there's no other. */
export function pickNext(player, stack, trinkets) {
  const { usable, pick } = lookInside(player, stack, trinkets);
  if (usable.length < 2) return false;
  player.setDynamicProperty(PICK, usable[(usable.indexOf(pick) + 1) % usable.length]);
  return true;
}
