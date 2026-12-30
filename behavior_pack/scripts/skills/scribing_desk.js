// The Scribing Desk: a crafting table for scrolls (John: "can you make the scribing desk like the kitchen counter ui since its like crafting?").
// It's a real container like the Kitchen Counter (food/counter.js explains the pictures and why a press in the book is a quick move): the game keeps
// and moves the items, this file looks inside every 2 ticks. The screen is ui/scribing_desk.json (tools/skills/desk_ui.py), with the counter's parts.
//   What goes in   any order, any slot. When exactly a recipe's items are inside, the scroll shows in the big slot
//   What comes out a press on that picture writes it: the items are used up and the scroll goes to your bag. Until then nothing is used (0.41.0: no wait, like
//                  the Kitchen Counter)
//   The list       the skills you know: press one and its items jump in from your bag. Red: something's missing. It scrolls, and its lines (your class,
//                  Every class, Runes from Scribing 10, Other classes) open one at a time (0.66.0): there are more skills than slots, and only what's
//                  in a slot can be pressed. The button shows only what you have at least one ingredient of
//   A scroll in    with an ink sac it becomes the skill you press (from 20); three of them and a glow ink sac make a Worn Scroll (from 30)
//   Whose work     the player who presses: what they know counts, and they get the XP
// desk.js has the costs, desk_recipes.js finds the recipe.
import { ItemStack, system, world } from "@minecraft/server";
import { attempt } from "../engine/attempt.js";
import { GHOST } from "../engine/config.js";
import { newItem } from "../engine/lore.js";
import { renewed } from "../engine/refuse.js";
import { typeIdOf } from "../engine/registry.js";
import { handOver } from "../food/eating.js";
import { hopperStops, isGhost, noPictures } from "../food/counter.js";
import { INK, PARCHMENT, bagOf, nameOf as itemName, plain } from "./desk.js";
import { MOST, WORN, defOf, isScroll, matching, missing, nameOf, partsOf, perkOf, scrollsIn, started, timesOf, typeOf } from "./desk_recipes.js";
import { learned } from "./learn.js";
import { WORN_SCROLL } from "./worn.js";
import { creative, gain, has, lucky, perkLevel } from "./side.js";

export const SCRIBING_DESK = "mcrpg:scribing_desk";
const range = (from, n) => Array.from({ length: n }, (_, i) => from + i);
/** The same numbers as in desk_ui.py, all 54 a container can have. The last ghost's name is the red line under the slots, the button's name and number are the
 *  open class's line under Other classes. */
export const SLOT = { in: range(0, 9), out: 9, ghosts: range(10, 6), filter: 16, lines: range(17, 4), book: range(21, MOST) };
export const SLOTS = 54;
const BLANK = "mcrpg:kitchen_blank", LACK = "§c§d", LOCKED = "§8§9", HIDDEN = "§0§0", RESULT = "§7§6";   // as in food/counter.js: colour codes, so the name reads the same without them
const ON = "§1§2", OFF = "§2§1";   // the button's two sides
const OPEN = "§a§b", ABOVE = "§3§4", BELOW = "§4§3", INNER = "§5§6", LINE = "§6§5";   // lines of the list: this one is open, it's above what's open or below it, the button's slot has one too, a class under Other classes
const FEW = ["§1§3", "§3§1"];   // 0 and 1 under a line: the rest is the number of the picture
const NEAR = 7, CYCLE = 30;
const XP = { scroll: 80, rune: 50 };
const PICTURES = range(SLOT.out, SLOTS - SLOT.out);

const desks = new Map();   // "dimension x y z" -> { who: player id, pin: the recipe picked in the list, open: the line that's open, only: just what you have
//                             something for, list: what's in it as it was sorted, keys: which line a picture stands for, drawn }
const using = new Map();   // player id -> the desk they used last
const placeOf = (block) => `${block.dimension.id} ${block.location.x} ${block.location.y} ${block.location.z}`;
const stateOf = (block) => { const k = placeOf(block); if (!desks.has(k)) desks.set(k, { drawn: [] }); return desks.get(k); };
const boxOf = (block) => block.getComponent("minecraft:inventory")?.container;
const top = (block) => ({ x: block.location.x + 0.5, y: block.location.y + 1.1, z: block.location.z + 0.5 });
const open = (player, recipe) => { const perk = perkOf(recipe); return !perk || has(player, perk); };

/** Whose screen to draw: the last player who used the desk if they're still near, else whoever stands near. */
function watcher(block, s) {
  const at = top(block), near = world.getAllPlayers().filter((p) => p.isValid && p.dimension.id === block.dimension.id && Math.hypot(p.location.x - at.x, p.location.y - at.y, p.location.z - at.z) < NEAR);
  return near.find((p) => p.id === s.who) ?? near[0];
}
/** What's in the nine slots: Map(item id, number). Named or enchanted things count as something else, so they're never used up. */
function inside(box) {
  const have = new Map();
  for (const i of SLOT.in) { const it = box.getItem(i), id = it && (plain(it) ? it.typeId : `${it.typeId} *`); if (it) have.set(id, (have.get(id) ?? 0) + it.amount); }
  return have;
}

/** Look at one desk. Called every 2 ticks by the block (minecraft:tick). */
export function tickDesk(block) {
  const box = boxOf(block);
  if (!box) return;
  const s = stateOf(block);
  if (noPictures(block, box, s, PICTURES)) return;
  const who = watcher(block, s);
  if (!who) return;
  tidy(box, who);
  draw(box, s, who);
}
/** What a press on the big slot writes now: the recipe of what's inside, if there's enough of it and this player can. */
function readyFor(player, s, have) {
  const recipe = have.size ? matching(player, have, s.pin) : undefined;
  return { recipe, ready: !!recipe && open(player, recipe) && timesOf(recipe, have) > 0 };
}

/** You pressed the scroll in the big slot: use the items up, and it's yours. What's inside is read again here, so a press can't write with something that
 *  somebody took out in the meantime. */
function write(player, block, box, s, typeId) {
  const { recipe, ready } = readyFor(player, s, inside(box));
  if (!ready || typeOf(recipe) !== typeId) return;
  const use = new Map(recipe.needs);
  let scrolls = recipe.scrolls ?? 0;
  for (const i of SLOT.in) {
    const it = box.getItem(i);
    if (!it || !plain(it)) continue;
    const old = isScroll(it.typeId) && defOf(it.typeId) !== recipe.def, some = Math.min(it.amount, old ? scrolls : use.get(it.typeId) ?? 0);
    if (!some) continue;
    if (old) scrolls -= some; else use.set(it.typeId, use.get(it.typeId) - some);
    if (it.amount > some) { it.amount -= some; box.setItem(i, it); } else box.setItem(i, undefined);
  }
  if (!inside(box).size) s.pin = undefined;
  const copy = recipe.how === "write", twice = copy && lucky(player, "scribing") && !creative(player);
  handOver(player, newItem(typeId, twice ? 2 : 1));
  if (copy) gain(player, "scribing", recipe.def.type === "rune" ? XP.rune : XP.scroll);   // rewriting gives none, or going back and forth would be the fastest way to level
  try { block.dimension.playSound("ui.cartography_table.take_result", top(block), { pitch: twice ? 1.4 : copy ? 1 : 0.8 }); } catch { /* unloaded */ }
}

// ---------------------------------------------------------------- pictures and text

/** Something a quick move dropped in a slot it doesn't belong in goes to a free slot, or back to the player. A scroll in the big slot goes to the player
 *  (until 0.41.0 real ones lay there). */
function tidy(box, player) {
  for (const i of PICTURES) {
    const it = box.getItem(i);
    if (!it || isGhost(it)) continue;
    box.setItem(i, undefined);
    const free = i === SLOT.out ? undefined : SLOT.in.find((k) => !box.getItem(k));
    if (free !== undefined) box.setItem(free, it); else handOver(player, it);
  }
}
function put(box, s, i, typeId, name, amount = 1) {
  const now = `${typeId} ${amount} ${name}`;
  if (s.drawn[i] === now && isGhost(box.getItem(i))) return;
  const it = new ItemStack(typeId, amount);
  it.nameTag = GHOST + name;
  box.setItem(i, it);
  s.drawn[i] = now;
}
function draw(box, s, who) {
  const have = inside(box), mine = creative(who) ? undefined : bagOf(who), all = { get: (id) => (mine ? (mine.get(id) ?? 0) + (have.get(id) ?? 0) : 999) };   // your bag and what's in the desk
  if (s.pin?.how === "write" && ![...have.keys()].every((id) => s.pin.needs.some(([x]) => x === id) || (isScroll(id) && s.pin.def.type === "spell"))) s.pin = undefined;   // you put something else in
  const { recipe, ready } = readyFor(who, s, have), hint = ready ? undefined : recipe && recipe.how !== "write" ? recipe : s.pin;
  // the big slot: the scroll itself when you can write it, a pale one when it's what you picked
  if (ready || hint) put(box, s, SLOT.out, typeOf(ready ? recipe : hint), `${ready ? RESULT : ""}§f${nameOf(ready ? recipe : hint)}`); else put(box, s, SLOT.out, BLANK, HIDDEN);
  // what you picked: pale pictures of what still has to go in, red for what you don't have
  const gone = hint ? missing(hint, all).map(([id]) => id) : [], show = (hint ? missing(hint, have) : []).filter(([id]) => !have.has(id)).map(([id, n]) => [id, n, gone.includes(id)]);
  const scrolls = hint?.scrolls ? hint.scrolls - scrollsIn(have, hint.def) : 0;
  if (scrolls > 0) show.push([anyScroll(who, mine, hint.def), scrolls, !!mine && scrollsIn(mine, hint.def) < scrolls]);
  const free = SLOT.in.filter((i) => !box.getItem(i));
  // like the anvil's "Too Expensive!": the one thing the pictures can't say
  const above = recipe ?? s.pin, perk = above && perkOf(above), words = perk && !has(who, perk) ? `§4Scribing level ${perkLevel(perk)}` : "";
  SLOT.ghosts.forEach((g, i) => { const it = show[free.indexOf(i)]; put(box, s, g, it?.[0] ?? BLANK, `${it?.[2] ? LACK : ""}${g === SLOT.ghosts.at(-1) ? words : ""}`, it?.[1]); });
  drawBook(box, s, all, who);
}
/** Your bag and the desk in one Map. */
function together(who, box) { const m = bagOf(who); for (const [id, n] of inside(box)) m.set(id, (m.get(id) ?? 0) + n); return m; }
/** "Any scroll will do", like the game's recipes that take any planks: another one you know every 1.5 seconds, those in your bag first. */
function anyScroll(who, mine, but) {
  const spare = [...(mine?.keys() ?? [])].filter((id) => isScroll(id) && defOf(id) !== but), pool = spare.length ? spare : [...learned(who)].map(typeIdOf).filter((id) => isScroll(id) && defOf(id) !== but);
  return pool[Math.floor(system.currentTick / CYCLE) % pool.length] ?? PARCHMENT;
}
/** The list: under the open line what you can write first, then what you miss something for, then what's locked. Sorted when you open the desk or press a
 *  line or the button and not after, so nothing moves under your finger. */
function drawBook(box, s, all, who) {
  const state = (r) => (!open(who, r) ? 2 : missing(r, all).length || (r.scrolls && !creative(who) && scrollsIn(together(who, box)) < r.scrolls) ? 1 : 0);
  const shown = ({ list }) => (!s.only || creative(who) ? list : list.filter((r) => started(r, r === WORN ? together(who, box) : all)));
  if (!s.list) {
    const { lines, others } = partsOf(who), n = (g) => shown(g).length;
    if (s.open === undefined) s.open = (lines[0] ?? lines[1]).key;
    const inner = others.find((g) => g.key === s.open), at = inner || s.open === "others" ? 3 : lines.findIndex((g) => g?.key === s.open);
    const named = (title, count, ...codes) => [...codes, FEW[count] ?? "", title].join("§r");   // a §r between two codes, or their halves could make a third
    const line = (key, title, code, count) => { const name = named(title, count, code, s.open === key || (inner && key === "others") ? OPEN : ""); s.keys.set(GHOST + name, key); return [name, Math.max(1, count)]; };
    s.keys = new Map();
    s.list = {
      lines: [...lines, others.length ? { key: "others", title: "Other classes" } : undefined].map((g, i) => (g ? line(g.key, g.title, i <= at || at < 0 ? ABOVE : BELOW, i === 3 ? others.filter(n).length : n(g)) : [HIDDEN, 1])),
      inner: inner ? [named(inner.title, n(inner), "", INNER, OPEN), Math.max(1, n(inner))] : ["", 1],
      classes: s.open === "others" ? others.map((g) => line(g.key, g.title, LINE, n(g))) : [],
      skills: shown(inner ?? lines[at] ?? { list: [] }).map((r, i) => [state(r), i, r]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]),
    };
  }
  const { lines, inner, classes, skills } = s.list;
  SLOT.lines.forEach((slot, i) => put(box, s, slot, BLANK, ...lines[i]));
  put(box, s, SLOT.filter, BLANK, (s.only ? ON : OFF) + inner[0], inner[1]);
  SLOT.book.forEach((slot, i) => {
    const r = skills[i];
    if (!r) return put(box, s, slot, BLANK, ...(classes[i] ?? [HIDDEN]));   // filled, so a quick move never lands there
    const k = state(r);
    return put(box, s, slot, typeOf(r), `${["", LACK, LOCKED][k]}§f${nameOf(r)}${k === 2 ? `\n§7Scribing level ${perkLevel(perkOf(r))}` : ""}`);
  });
}

// ---------------------------------------------------------------- the book

/** You pressed a picture: the scroll in the big slot, or something in the book. */
export function press(player, picture) {
  const block = using.get(player.id);
  if (block?.typeId !== SCRIBING_DESK) return;
  const box = boxOf(block), s = stateOf(block), full = picture.nameTag ?? "", name = full.replace(/§./g, "").split("\n")[0];
  if (!box) return;
  const key = s.keys?.get(full);
  if (full.includes(RESULT)) write(player, block, box, s, picture.typeId);
  else if (key) Object.assign(s, { open: s.open === key ? null : key, list: undefined });   // a second press closes it
  else if (full.includes(ON) || full.includes(OFF)) Object.assign(s, { only: !s.only, list: undefined });
  else { const recipe = s.list?.skills.find((r) => typeOf(r) === picture.typeId && nameOf(r) === name); if (recipe) pick(player, box, s, recipe); }
  tickDesk(block);
}
/** One set of its items goes from your bag into the slots, another set with every press. If something's missing nothing moves, and the slots show what
 *  it takes. With a scroll inside, the skill you press is what that scroll turns into. */
function pick(player, box, s, recipe) {
  const bag = player.getComponent("minecraft:inventory")?.container, have = inside(box);
  if (!bag) return;
  const swap = recipe.how === "write" && recipe.def.type === "spell" && has(player, "rewrite") && scrollsIn(have, recipe.def) > 0, needs = swap ? [[INK, 1]] : recipe.needs, scrolls = swap || recipe === WORN;
  s.pin = recipe;
  for (const i of SLOT.in) { const it = box.getItem(i); if (it && !(plain(it) && (needs.some(([id]) => id === it.typeId) || (scrolls && isScroll(it.typeId) && defOf(it.typeId) !== recipe.def)))) { box.setItem(i, undefined); handOver(player, it); } }
  if (!open(player, recipe)) return;
  const now = inside(box), mine = bagOf(player), free = creative(player);
  const sets = scrolls ? 1 : timesOf(recipe, now) + 1, want = needs.map(([id, n]) => [id, n * sets - (now.get(id) ?? 0)]).filter(([, n]) => n > 0);
  if (!free && want.some(([id, n]) => (mine.get(id) ?? 0) < n)) return;
  for (const [id, n] of want) {
    let left = n;
    const into = (stack) => {   // as much of it as one slot takes; how many went in
      const to = SLOT.in.find((i) => { const x = box.getItem(i); return x && x.typeId === id && plain(x) && x.amount < x.maxAmount; }) ?? SLOT.in.find((i) => !box.getItem(i));
      if (to === undefined) return 0;
      const there = box.getItem(to), some = Math.min(left, stack.amount, there ? there.maxAmount - there.amount : stack.amount), it = there ?? stack.clone();
      it.amount = (there?.amount ?? 0) + some; box.setItem(to, it); left -= some;
      return some;
    };
    if (free) { while (left > 0 && into(new ItemStack(id, Math.min(left, 16)))); continue; }
    for (let b = 0; b < bag.size && left > 0; b++) {
      for (let it = bag.getItem(b); it && it.typeId === id && plain(it) && left > 0; it = bag.getItem(b)) {   // again while a slot was full: the rest goes in the next one
        const some = into(it);
        if (!some) return;
        if (it.amount > some) { it.amount -= some; bag.setItem(b, it); } else bag.setItem(b, undefined);
      }
    }
  }
}

// ---------------------------------------------------------------- events
system.beforeEvents.startup.subscribe(({ blockComponentRegistry }) => {
  blockComponentRegistry.registerCustomComponent(SCRIBING_DESK, { onTick: ({ block }) => attempt("scribing desk", () => tickDesk(block)) });
});
/** A desk placed before 0.32.0 has no slots: put it down again in the same place. */
export function renew(block, player) {
  if (boxOf(block)) return;   // never one that has slots: there may be things in it
  const { location, dimension } = block;
  dimension.setBlockType(location, "minecraft:air");
  dimension.setBlockType(location, SCRIBING_DESK);
  renewed(player, block, () => boxOf(dimension.getBlock(location)));
}
world.beforeEvents.playerInteractWithBlock.subscribe((ev) => {
  const { block, player, isFirstEvent } = ev;
  if (block.typeId !== SCRIBING_DESK) { using.delete(player.id); return; }   // a picture from another block's screen isn't for this desk
  if (!boxOf(block)) { if (isFirstEvent !== false) system.run(() => attempt("scribing desk", () => renew(block, player))); return; }
  if (hopperStops(ev)) return;
  const s = stateOf(block);
  if (s.who !== player.id) s.pin = undefined;
  Object.assign(s, { who: player.id, open: undefined, list: undefined });
  using.set(player.id, block);
});
world.afterEvents.playerLeave.subscribe(({ playerId }) => using.delete(playerId));
world.afterEvents.playerBreakBlock.subscribe(({ block }) => desks.delete(placeOf(block)));
world.afterEvents.playerInventoryItemChange.subscribe(({ player, itemStack, slot }) => {   // food/counter.js takes the picture out of the bag, whoever's it is
  if (isGhost(itemStack) && using.has(player.id)) attempt("scribing desk", () => { clearGhost(player, slot); press(player, itemStack); });
});
/** Take a picture out of the bag. Looks first: the slot may hold something real by now. */
export function clearGhost(player, slot) {
  const bag = player.getComponent("minecraft:inventory")?.container;
  if (isGhost(bag?.getItem(slot))) bag.setItem(slot, undefined);
}
export const __test = { desks, using, stateOf, inside };
