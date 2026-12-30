// The Kitchen Counter: a crafting table for meals, with four slots (John, 0.40.0: "make it like a crafting table with no cooldown"). It's a real container
// (minecraft:block_entity in blocks/kitchen_counter.json), so the game keeps the food, moves it and drops it when the counter breaks. This file looks at each
// counter every 2 ticks: is there a meal in what's inside? The screen is ui/kitchen.json (tools/food/kitchen_ui.py).
//   What goes in   any order, any slot. When exactly a meal's ingredients are inside, the meal shows in the result slot
//   What comes out a press on that picture makes the meal: the food in the slots is used up and the meal goes to your bag. Until then nothing is used
//   Whose cooking  the player who presses: their Cooking level opens meals, and they get the XP and perks
//   Recipe list    50 slots hold a picture of every dish, in one scrolling list (0.66.0). A container has 54 slots at most, so everything that isn't
//                  a press has none: the pale pictures and the "Cooking level 30" are in the screen file, and codes in the names of the first dishes
//                  say which ones show. The tabs and the button above the list only change the player's own screen
// The screen only lets you quick-move a picture, which works the same with a finger, a mouse and a controller: it lands in your bag, and that's how pressed()
// knows what you pressed. It needs one free bag slot, like taking something out of a crafting table. The pictures are items marked with GHOST in their name.
// They're taken away wherever they turn up outside a counter.
import { ItemStack, system, world } from "@minecraft/server";
import { attempt } from "../engine/attempt.js";
import { GHOST } from "../engine/config.js";
import { newItem } from "../engine/lore.js";
import { refuse, renewed } from "../engine/refuse.js";
import { gain, has } from "../skills/side.js";
import { handOver } from "./eating.js";
import { asFood, bagOf, DISHES, dishOf, knows, matching, missing, nameOf, timesOf } from "./kitchen.js";
import { CHEESE_ITEM, xpOf } from "./meals.js";

export const KITCHEN_COUNTER = "mcrpg:kitchen_counter";
/** The same numbers as in kitchen_ui.py. The meal in the result slot is the last dish's slot: that one steps aside while there's something to take. */
const range = (from, n) => Array.from({ length: n }, (_, i) => from + i);
export const SLOT = { in: range(0, 4), book: range(4, 50), out: 53 };
export const SLOTS = 54;
/** The list's parts, in the order of kitchen_ui.py. */
export const KINDS = ["handheld", "bowl", "plate", "sweet"];
const kindOf = (d) => d.kind ?? "handheld";
const BLANK = "mcrpg:kitchen_blank";
const LACK = "§c§d", LOCKED = "§8§9", HIDDEN = "§0§0", REST = "§a§b";   // the same: something you miss, a dish you can't cook yet, the last dish while the meal takes its slot, what the button above the list hides
const RECIPE = "§9§8", RESULT = "§7§6";   // and what a picture you pressed was: a dish in the book, the meal in the result slot
/** Which of the screen's own pictures show: codes in the names of these slots, a number in two letters each. tok() in kitchen_ui.py. */
const CODES = { ghosts: range(4, 4), hint: 8, level: 9 }, LETTERS = "ijmnpqstu";
const tok = (n) => `§${LETTERS[Math.floor(n / 9)]}§${LETTERS[n % 9]}§r`, SHOW = tok(80), TWO = tok(79), RED = tok(78);
const FOODS = [...new Set(DISHES.flatMap((d) => d.needs.map(([id]) => id)))];
/** What's left of an ingredient when it's used. */
const LEFT = { "minecraft:milk_bucket": "minecraft:bucket" };
const NEAR = 7, BOWL = "minecraft:bowl";
const BATCH = 4, SAVED = 0.25;   // Big Batch: up to 4 at once. Nothing Wasted: 1 time in 4, one ingredient isn't used
export const isGhost = (stack) => stack?.typeId === BLANK || !!stack?.nameTag?.startsWith(GHOST);

/** A hopper would carry pictures off. They're worth nothing in a bag, but a furnace or a dispenser wouldn't know. */
export function hopperAt(block) {
  const { dimension: d, location: l } = block;
  try { if (d.getBlock({ x: l.x, y: l.y - 1, z: l.z })?.typeId === "minecraft:hopper") return true; } catch { /* unloaded */ }
  try { return d.getEntities({ type: "minecraft:hopper_minecart", location: { x: l.x + 0.5, y: l.y - 0.5, z: l.z + 0.5 }, maxDistance: 1.5 }).length > 0; } catch { return false; }
}
/** The Kitchen Counter and the Scribing Desk, looked at every other tick: with a hopper under it there are no pictures. True: it has one. */
export function noPictures(block, box, s, slots) {
  if (s.odd = !s.odd) s.hopper = hopperAt(block);
  if (s.hopper) { for (const i of slots) if (isGhost(box.getItem(i))) box.setItem(i, undefined); s.drawn = []; }
  return s.hopper;
}
/** Before the game opens one of the two: not while a hopper is under it. A puff shows where. */
export function hopperStops(ev) {
  const { block, player } = ev, l = block.location;
  if ((player.isSneaking && ev.itemStack) || !hopperAt(block)) return false;
  ev.cancel = true;
  if (ev.isFirstEvent !== false) system.run(() => refuse(player, "no", { x: l.x + 0.5, y: l.y - 0.5, z: l.z + 0.5 }));
  return true;
}

const counters = new Map();   // "dimension x y z" -> { cook: player id, drawn: [text of each picture slot],
//                             order: the dishes as they were sorted when you opened it, rest: the ones the button hides, pin: the dish you picked }
const using = new Map();      // player id -> the counter they used last
const keyOf = (block) => `${block.dimension.id} ${block.location.x} ${block.location.y} ${block.location.z}`;
const stateOf = (block) => { const k = keyOf(block); if (!counters.has(k)) counters.set(k, { drawn: [] }); return counters.get(k); };

/** Whose screen to draw: the last player who used the counter if they're still near, else whoever stands near. */
function watcher(block, s) {
  const at = { x: block.location.x + 0.5, y: block.location.y + 0.5, z: block.location.z + 0.5 };
  const near = world.getAllPlayers().filter((p) => p.isValid && p.dimension.id === block.dimension.id && Math.hypot(p.location.x - at.x, p.location.y - at.y, p.location.z - at.z) < NEAR);
  return near.find((p) => p.id === s.cook) ?? near[0];
}
const boxOf = (block) => block.getComponent("minecraft:inventory")?.container;
/** What's in the four slots: Map(item id, number), with every egg counted as an egg. */
function inside(box) {
  const have = new Map();
  for (const i of SLOT.in) { const it = box.getItem(i); if (it) have.set(asFood(it.typeId), (have.get(asFood(it.typeId)) ?? 0) + it.amount); }
  return have;
}
/** How many of a dish one press makes: 1, or up to 4 with Big Batch. 0 when there isn't enough food for one, or the player can't make it yet. */
const batchOf = (player, dish, have) => (dish && player && knows(player, dish) ? Math.min(timesOf(dish, have), has(player, "big_batch") ? BATCH : 1) : 0);

/** Look at one counter. Called every 2 ticks by the block (minecraft:tick). */
export function tickCounter(block) {
  const box = boxOf(block);
  if (!box || box.size < SLOTS) return;   // a counter from before 0.66.0: renew() changes it when you use it
  const s = stateOf(block);
  if (noPictures(block, box, s, SLOT.book)) return;
  const player = watcher(block, s);
  if (!player) return;
  tidy(box, s, player);
  draw(box, s, player);
}

/** You pressed the meal in the result slot: use the food up, and the meal is yours. What's inside is read again here, so a press can't make something out of
 *  food that somebody took out in the meantime. */
function make(player, id) {
  const block = using.get(player.id), box = block?.typeId === KITCHEN_COUNTER ? boxOf(block) : undefined;
  if (!box) return;
  const have = inside(box), dish = matching(have), n = dish?.id === id ? batchOf(player, dish, have) : 0;
  if (!n) return;
  const use = new Map(dish.needs.map(([x, k]) => [x, k * n])), food = dish === CHEESE_ITEM ? [] : dish.needs.map(([x]) => x).filter((x) => x !== BOWL);
  if (food.length && has(player, "nothing_wasted")) for (let k = 0; k < n; k++) if (Math.random() < SAVED) { const x = food[Math.floor(Math.random() * food.length)]; use.set(x, Math.max(0, use.get(x) - 1)); }
  for (const i of SLOT.in) {
    const it = box.getItem(i), x = it && asFood(it.typeId), some = it ? Math.min(it.amount, use.get(x) ?? 0) : 0;
    if (!some) continue;
    use.set(x, use.get(x) - some);
    if (it.amount > some) { it.amount -= some; box.setItem(i, it); } else box.setItem(i, LEFT[x] ? new ItemStack(LEFT[x], some) : undefined);   // the milk's bucket stays
  }
  stateOf(block).pin = undefined;
  handOver(player, newItem(dish.id, n * (dish.makes ?? 1)));
  if (dish !== CHEESE_ITEM) gain(player, "cooking", xpOf(dish) * n);
  tickCounter(block);
}

// ---------------------------------------------------------------- pictures

/** Food that a quick move dropped in a slot it doesn't belong in goes to a free slot, or back to the player. A meal goes to the player (until 0.40.0 the
 *  result slot held real ones). */
function tidy(box, s, player) {
  for (const i of SLOT.book) {
    const it = box.getItem(i);
    if (!it || isGhost(it)) continue;
    box.setItem(i, undefined); s.drawn[i] = undefined;
    const free = dishOf(it.typeId) && it.typeId !== CHEESE_ITEM.id ? undefined : SLOT.in.find((k) => !box.getItem(k));
    if (free !== undefined) box.setItem(free, it); else handOver(player, it);
  }
}
function put(box, s, i, typeId, name, amount = 1) {
  const now = `${typeId} ${amount} ${name}`;
  if (s.drawn[i] === now && box.getItem(i)) return;
  const it = new ItemStack(typeId, amount);
  it.nameTag = GHOST + name;
  box.setItem(i, it);
  s.drawn[i] = now;
}
function draw(box, s, player) {
  const have = inside(box), all = bagOf(player);
  for (const [id, n] of have) all.set(id, (all.get(id) ?? 0) + n);   // your bag and what's in the counter
  if (s.pin && ![...have.keys()].every((id) => s.pin.needs.some(([x]) => x === id))) s.pin = undefined;   // you put something else in
  const dish = have.size ? matching(have) : undefined, n = batchOf(player, dish, have), hint = n ? undefined : s.pin;
  // codes for what the screen draws itself. The recipe you picked: a pale meal, and pale pictures of what still has to go in, red for what you don't have
  const codes = {}, free = SLOT.in.filter((i) => !box.getItem(i)), show = hint ? missing(hint, have).filter(([id]) => !have.has(id)) : [], gone = hint ? missing(hint, all) : [];
  if (hint) codes[CODES.hint] = SHOW + tok(DISHES.indexOf(hint));
  show.forEach(([id, k], i) => { if (free[i] !== undefined) codes[CODES.ghosts[free[i]]] = SHOW + tok(FOODS.indexOf(id)) + (k > 1 ? TWO : "") + (gone.some(([x]) => x === id) ? RED : ""); });
  // like the anvil's "Too Expensive!": the one thing the pictures can't say
  const above = dish && timesOf(dish, have) > 0 ? dish : s.pin;
  if (above && !knows(player, above)) codes[CODES.level] = SHOW + tok(above.level);
  drawBook(box, s, all, player, codes, n ? dish : undefined, n);
}
/** The dishes, kind by kind: the ones you can cook now first, then the ones you have something for, then the rest, then what's above your level. Sorted when
 *  you open the counter and not after, so nothing moves under your finger. A meal that's ready takes the last slot. */
function drawBook(box, s, all, player, codes, meal, n) {
  const state = (d) => (!knows(player, d) ? 3 : !missing(d, all).length ? 0 : d.needs.some(([id]) => id !== BOWL && all.has(id)) ? 1 : 2);   // a bowl alone would count for every bowl meal
  if (!s.order) {
    const sorted = DISHES.map((d) => [KINDS.indexOf(kindOf(d)), state(d), d.level, d]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
    s.order = sorted.map((x) => x[3]); s.rest = new Set(sorted.filter((x) => x[1] > 1).map((x) => x[3]));
  }
  SLOT.book.forEach((at, i) => {
    if (at === SLOT.out && meal) return put(box, s, at, meal.id, `${RESULT}${HIDDEN}§f${meal.name}`, n * (meal.makes ?? 1));
    const d = s.order[i], st = state(d), locked = st === 3;
    return put(box, s, at, d.id, `${["", LACK, LACK, LOCKED][st]}${s.rest.has(d) ? REST : ""}${RECIPE}${codes[at] ?? ""}§f${d.name}${locked ? `\n§7Cooking level ${d.level}` : ""}`);
  });
}
/** You pressed a dish in the book: one set of its food goes from your bag into the slots, another set with every press. If something's missing nothing
 *  moves, and the slots show what it takes. */
export function pick(player, dish) {
  const block = using.get(player.id);
  if (block?.typeId !== KITCHEN_COUNTER) return;
  const box = block.getComponent("minecraft:inventory")?.container, bag = player.getComponent("minecraft:inventory")?.container, s = stateOf(block);
  if (!box || !bag) return;
  s.pin = dish;
  for (const i of SLOT.in) { const it = box.getItem(i); if (it && !dish.needs.some(([id]) => id === asFood(it.typeId))) { box.setItem(i, undefined); handOver(player, it); } }
  const have = inside(box), mine = bagOf(player);
  const sets = timesOf(dish, have) + 1, want = dish.needs.map(([id, n]) => [id, n * sets - (have.get(id) ?? 0)]).filter(([, n]) => n > 0);
  if (!knows(player, dish) || want.some(([id, n]) => (mine.get(id) ?? 0) < n)) return;
  for (const [id, n] of want) {
    let left = n;
    for (let b = 0; b < bag.size && left > 0; b++) {
      const it = bag.getItem(b);
      if (!it || asFood(it.typeId) !== id) continue;
      const to = SLOT.in.find((i) => { const x = box.getItem(i); return x && x.typeId === it.typeId && x.nameTag === it.nameTag && x.amount < x.maxAmount; }) ?? SLOT.in.find((i) => !box.getItem(i));
      if (to === undefined) break;
      const there = box.getItem(to), some = Math.min(left, it.amount, there ? there.maxAmount - there.amount : it.amount), put = there ?? it.clone();
      put.amount = (there?.amount ?? 0) + some; box.setItem(to, put);
      if (it.amount > some) { it.amount -= some; bag.setItem(b, it); } else bag.setItem(b, undefined);
      left -= some;
      if (left > 0 && it.amount > some) b--;   // the slot was full: the rest of this stack goes in the next one
    }
  }
}

// ---------------------------------------------------------------- events
system.beforeEvents.startup.subscribe(({ blockComponentRegistry }) => {
  blockComponentRegistry.registerCustomComponent(KITCHEN_COUNTER, { onTick: ({ block }) => attempt("kitchen", () => tickCounter(block)) });
});
/** A counter placed before 0.66.0 has too few slots for the list: put it down again in the same place, and give back the food that was in it. */
export function renew(block, player) {
  const box = block.getComponent("minecraft:inventory")?.container, { location, dimension, permutation } = block;
  if (box && box.size >= SLOTS) return;
  for (let i = 0; i < (box?.size ?? 0); i++) { const it = box.getItem(i); if (it) { box.setItem(i, undefined); if (!isGhost(it)) handOver(player, it); } }
  dimension.setBlockType(location, "minecraft:air");
  dimension.getBlock(location)?.setPermutation(permutation);
  counters.delete(keyOf(block));
  renewed(player, block, () => (dimension.getBlock(location)?.getComponent("minecraft:inventory")?.container?.size ?? 0) >= SLOTS);
}
world.beforeEvents.playerInteractWithBlock.subscribe((ev) => {
  const { block, player, isFirstEvent } = ev;
  if (block.typeId !== KITCHEN_COUNTER) { using.delete(player.id); return; }   // a picture from another block's screen isn't for this counter
  if ((block.getComponent("minecraft:inventory")?.container?.size ?? 0) < SLOTS) { if (isFirstEvent !== false) system.run(() => attempt("kitchen", () => renew(block, player))); return; }
  if (hopperStops(ev)) return;
  const s = stateOf(block);
  if (s.cook !== player.id) s.pin = undefined;
  s.cook = player.id; s.order = undefined; using.set(player.id, block);
});
world.afterEvents.playerLeave.subscribe(({ playerId }) => using.delete(playerId));
world.afterEvents.playerBreakBlock.subscribe(({ block }) => counters.delete(keyOf(block)));
// a broken counter drops everything inside: the pictures vanish before anyone can pick them up
world.afterEvents.entitySpawn.subscribe(({ entity }) => {
  if (entity?.typeId !== "minecraft:item") return;
  attempt("kitchen pictures", () => { if (isGhost(entity.getComponent("minecraft:item")?.itemStack)) entity.remove(); });
});
/** A picture landed in someone's bag: take it away, and do what it stands for. */
function pressed({ player, itemStack, slot }) {
  if (!isGhost(itemStack)) return;
  attempt("kitchen pictures", () => { const bag = player.getComponent("minecraft:inventory").container; if (isGhost(bag.getItem(slot))) bag.setItem(slot, undefined); });
  const name = itemStack.nameTag ?? "", dish = name.includes(RECIPE) && dishOf(itemStack.typeId);
  if (name.includes(RESULT)) attempt("kitchen", () => make(player, itemStack.typeId));
  else if (dish) attempt("kitchen book", () => pick(player, dish));
}
world.afterEvents.playerInventoryItemChange.subscribe(pressed);
export const __test = { counters, using, stateOf, make, pressed };
