// The Scribing Desk: a crafting table for scrolls (John: "can you make the scribing desk like the kitchen counter ui since its like crafting?").
// It's a real container like the Kitchen Counter (food/counter.js explains the pictures and why a press in the book is a quick move): the game keeps
// and moves the items, this file looks inside every 2 ticks. The screen is ui/scribing_desk.json (tools/skills/desk_ui.py), with the counter's parts.
//   What goes in   any order, any slot. When exactly a recipe's items are inside, the scroll shows in the big slot
//   What comes out a press on that picture writes it: the items are used up and the scroll goes to your bag. Until then nothing is used (0.41.0: no wait, like
//                  the Kitchen Counter)
//   The book       the skills you know, your own class first: press one and its items jump in from your bag. Red: something's missing. A second
//                  tab has the runes (from Scribing 10), the arrows turn the page, the button shows only what you have at least one ingredient of
//   A scroll in    with an ink sac it becomes the skill you press (from 20); three of them and a glow ink sac make a Worn Scroll (from 30)
//   Whose work     the player who presses: what they know counts, and they get the XP
// desk.js has the costs, desk_recipes.js finds the recipe.
import { ItemStack, system, world } from "@minecraft/server";
import { attempt } from "../engine/attempt.js";
import { newItem } from "../engine/lore.js";
import { renewed } from "../engine/refuse.js";
import { typeIdOf } from "../engine/registry.js";
import { handOver } from "../food/eating.js";
import { hopperStops, isGhost, noPictures } from "../food/counter.js";
import { INK, PARCHMENT, bagOf, nameOf as itemName, plain } from "./desk.js";
import { PER_PAGE, WORN, defOf, isScroll, matching, missing, nameOf, pagesOf, partsOf, perkOf, scrollsIn, started, timesOf, typeOf } from "./desk_recipes.js";
import { learned } from "./learn.js";
import { WORN_SCROLL } from "./worn.js";
import { creative, gain, has, lucky, perkLevel } from "./side.js";

export const SCRIBING_DESK = "mcrpg:scribing_desk";
const range = (from, n) => Array.from({ length: n }, (_, i) => from + i);
/** The same numbers as in desk_ui.py. A container has 54 slots at most, so two pictures carry a text as well: the button the page's name, "back" the "1/2". */
export const SLOT = { in: range(0, 9), out: 9, ghosts: range(10, 9), book: range(19, PER_PAGE), text: 47, result: 48, filter: 49, scrolls: 50, runes: 51, prev: 52, next: 53 };
export const SLOTS = 54;
const GHOST = "§r§g§h§r", BLANK = "mcrpg:kitchen_blank", LACK = "§c§d", LOCKED = "§8§9", HIDDEN = "§0§0", CHOSEN = "§a§b", RESULT = "§7§6";   // as in food/counter.js: colour codes, so the name reads the same without them
const ON = "§1§2", OFF = "§2§1", BACK = "§3§4", NEXT = "§4§3";   // the button's two sides and the two arrows
const NEAR = 7, CYCLE = 30;
const XP = { scroll: 80, rune: 50 };
const PICTURES = [SLOT.out, ...range(SLOT.ghosts[0], SLOTS - SLOT.ghosts[0])];

const desks = new Map();   // "dimension x y z" -> { who: player id, pin: the recipe picked in the book, tab, page, only: just what you have something for,
//                             pages: the book as it was sorted, drawn }
const using = new Map();   // player id -> the desk they used last
const placeOf = (block) => `${block.dimension.id} ${block.location.x} ${block.location.y} ${block.location.z}`;
const stateOf = (block) => { const k = placeOf(block); if (!desks.has(k)) desks.set(k, { tab: "scroll", page: 0, drawn: [] }); return desks.get(k); };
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
  if (ready) put(box, s, SLOT.out, typeOf(recipe), `${RESULT}§f${nameOf(recipe)}`); else put(box, s, SLOT.out, BLANK, HIDDEN);
  if (hint) put(box, s, SLOT.result, typeOf(hint), `§f${nameOf(hint)}`); else put(box, s, SLOT.result, BLANK, "");
  // what you picked: pale pictures of what still has to go in, red for what you don't have
  const gone = hint ? missing(hint, all).map(([id]) => id) : [], show = (hint ? missing(hint, have) : []).filter(([id]) => !have.has(id)).map(([id, n]) => [id, n, gone.includes(id)]);
  const scrolls = hint?.scrolls ? hint.scrolls - scrollsIn(have, hint.def) : 0;
  if (scrolls > 0) show.push([anyScroll(who, mine, hint.def), scrolls, !!mine && scrollsIn(mine, hint.def) < scrolls]);
  const free = SLOT.in.filter((i) => !box.getItem(i));
  SLOT.ghosts.forEach((g, i) => { const it = show[free.indexOf(i)]; if (it) put(box, s, g, it[0], `${it[2] ? LACK : ""}§f${isScroll(it[0]) ? "Any scroll" : itemName(it[0])}`, it[1]); else put(box, s, g, BLANK, ""); });
  // like the anvil's "Too Expensive!": the one thing the pictures can't say
  const above = recipe ?? s.pin, perk = above && perkOf(above);
  put(box, s, SLOT.text, BLANK, perk && !has(who, perk) ? `§4Scribing level ${perkLevel(perk)}` : "");
  drawBook(box, s, all, who);
}
/** Your bag and the desk in one Map. */
function together(who, box) { const m = bagOf(who); for (const [id, n] of inside(box)) m.set(id, (m.get(id) ?? 0) + n); return m; }
/** "Any scroll will do", like the game's recipes that take any planks: another one you know every 1.5 seconds, those in your bag first. */
function anyScroll(who, mine, but) {
  const spare = [...(mine?.keys() ?? [])].filter((id) => isScroll(id) && defOf(id) !== but), pool = spare.length ? spare : [...learned(who)].map(typeIdOf).filter((id) => isScroll(id) && defOf(id) !== but);
  return pool[Math.floor(system.currentTick / CYCLE) % pool.length] ?? PARCHMENT;
}
/** One page of the book: what you can write first, then what you miss something for, then what's locked. Sorted when you open the desk or press a tab or
 *  the button and not after, so nothing moves under your finger. */
function drawBook(box, s, all, who) {
  const state = (r) => (!open(who, r) ? 2 : missing(r, all).length || (r.scrolls && !creative(who) && scrollsIn(together(who, box)) < r.scrolls) ? 1 : 0);
  s.pages ??= pagesOf(partsOf(who, s.tab).map(({ title, list }) => ({ title, list: list.map((r, i) => [state(r), i, r]).filter(([, , r]) => !s.only || creative(who) || started(r, r === WORN ? together(who, box) : all)).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]) })).filter((g, i) => i === 0 || g.list.length));
  const n = s.pages.length, page = s.pages[s.page = ((s.page % n) + n) % n];   // on from the last page is the first
  SLOT.book.forEach((slot, i) => {
    const r = page.list[i];
    if (!r) return put(box, s, slot, BLANK, HIDDEN);   // filled, so a quick move never lands there
    const k = state(r);
    return put(box, s, slot, typeOf(r), `${["", LACK, LOCKED][k]}§f${nameOf(r)}${k === 2 ? `\n§7Scribing level ${perkLevel(perkOf(r))}` : ""}`);
  });
  put(box, s, SLOT.scrolls, PARCHMENT, `${s.tab === "scroll" ? CHOSEN : ""}§fScrolls`);
  put(box, s, SLOT.runes, "mcrpg:empower", `${s.tab === "rune" ? CHOSEN : ""}§fRunes`);
  put(box, s, SLOT.filter, BLANK, `${s.only ? ON : OFF}§r${page.title}`);
  put(box, s, SLOT.prev, BLANK, n > 1 ? `${BACK}§r${s.page + 1}/${n}` : HIDDEN); put(box, s, SLOT.next, BLANK, n > 1 ? NEXT : HIDDEN);
}

// ---------------------------------------------------------------- the book

/** You pressed a picture: the scroll in the big slot, or something in the book. */
export function press(player, picture) {
  const block = using.get(player.id);
  if (block?.typeId !== SCRIBING_DESK) return;
  const box = boxOf(block), s = stateOf(block), full = picture.nameTag ?? "", name = full.replace(/§./g, "").split("\n")[0];
  if (!box) return;
  const show = (what) => Object.assign(s, { page: 0, pages: undefined }, what);
  if (full.includes(RESULT)) write(player, block, box, s, picture.typeId);
  else if (picture.typeId === BLANK) { if (full.includes(NEXT)) s.page++; else if (full.includes(BACK)) s.page--; else if (full.includes(ON) || full.includes(OFF)) show({ only: !s.only }); }
  else if (name === "Scrolls") show({ tab: "scroll" });
  else if (name === "Runes") show({ tab: "rune" });
  else { const recipe = s.pages?.[s.page]?.list.find((r) => typeOf(r) === picture.typeId && nameOf(r) === name); if (recipe) pick(player, box, s, recipe); }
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
  Object.assign(s, { who: player.id, tab: "scroll", page: 0, pages: undefined });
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
