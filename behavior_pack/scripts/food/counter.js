// The Kitchen Counter: a crafting table for meals, with four slots (John, 0.40.0: "make it like a crafting table with no cooldown"). It's a real container
// (minecraft:block_entity in blocks/kitchen_counter.json), so the game keeps the food, moves it and drops it when the counter breaks. This file looks at each
// counter every 2 ticks: is there a meal in what's inside? The screen is ui/kitchen.json (tools/food/kitchen_ui.py).
//   What goes in   any order, any slot. When exactly a meal's ingredients are inside, the meal shows in the result slot
//   What comes out a press on that picture makes the meal: the food in the slots is used up and the meal goes to your bag. Until then nothing is used
//   Whose cooking  the player who presses: their Cooking level opens meals, and they get the XP and perks
//   Recipe book    28 slots hold a page of pictures of dishes; the tabs and arrows are pictures too, and turn the page (0.35.0: a container has 54
//                  slots at most, so 50 dishes don't fit at once)
// The screen only lets you quick-move a picture, which works the same with a finger, a mouse and a controller: it lands in your bag, and that's how pressed()
// knows what you pressed. It needs one free bag slot, like taking something out of a crafting table. The pictures are items marked with GHOST in their name.
// They're taken away wherever they turn up outside a counter.
import { ItemStack, system, world } from "@minecraft/server";
import { attempt } from "../engine/attempt.js";
import { newItem } from "../engine/lore.js";
import { refuse, renewed } from "../engine/refuse.js";
import { gain, has } from "../skills/side.js";
import { handOver } from "./eating.js";
import { asFood, bagOf, DISHES, dishOf, knows, matching, missing, nameOf, timesOf } from "./kitchen.js";
import { CHEESE_ITEM, xpOf } from "./meals.js";

export const KITCHEN_COUNTER = "mcrpg:kitchen_counter";
/** The same numbers as in kitchen_ui.py. Slot 9 was the arrow of the furnace look (until 0.40.0) and stays empty: other slots, and every counter would have to be placed again. */
const range = (from, n) => Array.from({ length: n }, (_, i) => from + i), PER_PAGE = 28;
export const SLOT = { in: range(0, 4), out: 4, ghosts: range(5, 4), spare: 9, text: 10, book: range(11, PER_PAGE), result: 39, filter: 40, tabs: range(41, 5), prev: 46, next: 47, page: 48, title: 49 };
export const SLOTS = 50;
/** The book's tabs, in the order of kitchen_ui.py. */
const TABS = [["all", "All"], ["handheld", "Handhelds"], ["bowl", "Bowls"], ["plate", "Plates"], ["sweet", "Sweets"]];
const GHOST = "§r§g§h§r", BLANK = "mcrpg:kitchen_blank";   // colour codes: the name reads the same without them
const LACK = "§c§d", LOCKED = "§8§9", HIDDEN = "§0§0", CHOSEN = "§a§b";   // the same: something you miss, a dish you can't cook yet, an empty place in the book, the open tab
const RECIPE = "§9§8", RESULT = "§7§6";   // and what a picture you pressed was: a dish in the book, the meal in the result slot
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

const PICTURES = [SLOT.out, ...SLOT.ghosts, ...range(SLOT.spare, SLOTS - SLOT.spare)];
const counters = new Map();   // "dimension x y z" -> { cook: player id, drawn: [text of each picture slot],
//                             order: the book's dishes as they were sorted when you opened it, pin: the dish you picked, only: show just what you can make,
//                             tab, page: what the book is open at }
const using = new Map();      // player id -> the counter they used last
const keyOf = (block) => `${block.dimension.id} ${block.location.x} ${block.location.y} ${block.location.z}`;
const stateOf = (block) => { const k = keyOf(block); if (!counters.has(k)) counters.set(k, { drawn: [], tab: "all", page: 0 }); return counters.get(k); };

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
  if (!box || box.size < SLOTS) return;   // a counter from before 0.35.0: renew() changes it when you use it
  const s = stateOf(block);
  if (noPictures(block, box, s, PICTURES)) return;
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
  for (const i of PICTURES) {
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
  // the result: the meal itself when you can make it, a pale one when it's the recipe you picked
  if (n) put(box, s, SLOT.out, dish.id, `${RESULT}§f${dish.name}`, n * (dish.makes ?? 1)); else put(box, s, SLOT.out, BLANK, HIDDEN);
  if (hint) put(box, s, SLOT.result, hint.id, `§f${hint.name}`, hint.makes ?? 1); else put(box, s, SLOT.result, BLANK, "");
  // the recipe you picked: pale pictures of what still has to go in, red for what you don't have
  const free = SLOT.in.filter((i) => !box.getItem(i)), show = hint ? missing(hint, have).filter(([id]) => !have.has(id)) : [], gone = hint ? missing(hint, all) : [];
  SLOT.ghosts.forEach((g, i) => { const it = show[free.indexOf(i)]; if (it) put(box, s, g, it[0], `${gone.some(([id]) => id === it[0]) ? LACK : ""}§f${nameOf(it[0])}`, it[1]); else put(box, s, g, BLANK, ""); });
  // like the anvil's "Too Expensive!": the one thing the pictures can't say
  const above = dish && timesOf(dish, have) > 0 ? dish : s.pin;
  put(box, s, SLOT.text, BLANK, above && !knows(player, above) ? `§4Cooking level ${above.level}` : "");
  put(box, s, SLOT.spare, BLANK, "");
  drawBook(box, s, all, player);
}
/** Every dish: the ones you can cook now first, then the ones you miss something for, then the ones above your level. Sorted when you open the counter
 *  and not after, so nothing moves under your finger. */
function drawBook(box, s, all, player) {
  const state = (d) => (!knows(player, d) ? 2 : missing(d, all).length ? 1 : 0);
  s.order ??= DISHES.map((d) => [state(d), d.level, d]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
  if (s.only) s.can ??= s.order.filter((d) => d.needs.some(([id]) => id !== BOWL && all.has(id)));   // a bowl alone would show every bowl meal
  const show = (s.only ? s.can : s.order).filter((d) => s.tab === "all" || (d.kind ?? "handheld") === s.tab), pages = Math.max(1, Math.ceil(show.length / PER_PAGE)), many = pages > 1;
  s.page = ((s.page % pages) + pages) % pages;   // on from the last page is the first
  SLOT.book.forEach((at, i) => {
    const d = show[s.page * PER_PAGE + i];
    if (!d) return put(box, s, at, BLANK, HIDDEN);   // filled, so a quick move never lands there
    const st = state(d);
    return put(box, s, at, d.id, `${["", LACK, LOCKED][st]}${RECIPE}§f${d.name}${st === 2 ? `\n§7Cooking level ${d.level}` : ""}`);
  });
  TABS.forEach(([id, name], i) => put(box, s, SLOT.tabs[i], BLANK, `${s.tab === id ? CHOSEN : ""}§f${name}`));
  put(box, s, SLOT.title, BLANK, TABS.find(([id]) => id === s.tab)[1]);
  put(box, s, SLOT.page, BLANK, many ? `${s.page + 1}/${pages}` : "");
  put(box, s, SLOT.prev, BLANK, many ? "§fPage back" : HIDDEN); put(box, s, SLOT.next, BLANK, many ? "§fNext page" : HIDDEN);
  put(box, s, SLOT.filter, BLANK, s.only ? "{on}" : "{off}");
}
/** You pressed a tab, an arrow or the button above the book. */
export function turn(player, name) {
  const block = using.get(player.id), tab = TABS.find(([, title]) => title === name)?.[0];
  if (block?.typeId !== KITCHEN_COUNTER) return;
  const s = stateOf(block);
  if (/^\{o/.test(name)) filter(player);
  else if (name === "Next page") s.page++;
  else if (name === "Page back") s.page--;
  else if (tab) Object.assign(s, { tab, page: 0 });
}
/** The button above the book: every dish, or only the ones you have at least one ingredient of (John, 0.40.0). */
export function filter(player) {
  const block = using.get(player.id);
  if (block?.typeId !== KITCHEN_COUNTER) return;
  const s = stateOf(block);
  s.only = !s.only; s.page = 0; s.order = s.can = undefined;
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
/** A counter placed before 0.35.0 has too few slots for the book: put it down again in the same place, and give back the food that was in it. */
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
  s.cook = player.id; s.order = s.can = undefined; s.tab = "all"; s.page = 0; using.set(player.id, block);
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
  else if (itemStack.typeId === BLANK) attempt("kitchen book", () => turn(player, name.replace(/§./g, "")));
}
world.afterEvents.playerInventoryItemChange.subscribe(pressed);
export const __test = { counters, using, stateOf, make, pressed };
