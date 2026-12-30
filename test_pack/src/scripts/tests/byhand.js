// A pouch filled by hand like Minecraft's bundle, with room for exactly three (John, Dec 30 20:45). The bag screen counts an item by its stack size:
// 64 / most in a stack, so 16 for one that stacks to 4, and a whole 64 for one that doesn't stack, whatever its weight modifier says (test pack 1.1.0).
//   four:  charms that stack to 4, in a bundle with a limit of 48. Three should go in.
//   same:  four of one kind. Do two of a kind still fill two of the three places?
//   bar:   charms that DON'T stack, with a charge bar, like our trinkets today. They're storage items themselves: Minecraft lets a bundle go into a bundle
//          at its own small weight, so the screen may read the modifier of a storage item. If it works, the trinkets can stay as they are.
//   nobar: the same without the bar, only when bar fails.
//   free:  only when bar fails: plain charms that don't stack, in a bundle with three slots and no weight limit at all.
//   small: charms that stack to 64, in a bundle with a limit of 3.
//   moj:   the first charms in Minecraft's own bundle: four should go in.
import { ItemStack } from "@minecraft/server";
import { attempt, bagOf, countOf, useWord } from "./kit.js";

const N = "rbtest:n", DIRT = "minecraft:dirt", COLORS = ["red", "blue", "gold", "green"], P = "rbtest:pouch_48", four = COLORS.map((c) => `rbtest:four_${c}`);
const FILLS = {
  four: { bag: P, name: "Pouch A", want: 3, items: four, what: "the four charms (red, blue, gold, green)" },
  same: { bag: P, name: "Pouch A", want: 3, items: [four[0], four[0], four[0], four[0]], what: "the four Red Charms" },
  bar: { bag: P, name: "Pouch A", want: 3, items: Array(4).fill("rbtest:big_bar"), what: "the four Big Charms" },
  nobar: { bag: P, name: "Pouch A", want: 3, items: Array(4).fill("rbtest:big_plain"), what: "the four Plain Big Charms" },
  free: { bag: "rbtest:pouch_free", name: "Pouch C", want: 3, items: Array(4).fill("rbtest:charm_plain"), what: "the four Plain Charms" },
  small: { bag: "rbtest:pouch_3", name: "Pouch B", want: 3, items: COLORS.map((c) => `rbtest:small_${c}`), what: "the four Small Charms" },
  moj: { bag: "minecraft:bundle", name: "the brown Bundle", want: 4, items: four, what: "the four charms" },
};
const ORDER = ["four", "out", "press", "same", "bar", "nobar", "free", "small", "moj"];
const ALL_IDS = new Set([DIRT, ...Object.values(FILLS).flatMap((f) => [f.bag, ...f.items])]);

const boxOf = (stack) => { try { return stack?.getComponent("minecraft:inventory")?.container; } catch { return undefined; } };
const inside = (stack) => { const box = boxOf(stack), out = []; for (let i = 0; i < (box?.size ?? 0); i++) { const it = box.getItem(i); if (it) out.push(it); } return out; };
const sum = (list) => list.reduce((n, x) => n + x.amount, 0);
const slotOf = (p, id) => { const bag = bagOf(p); for (let i = 0; i < bag.size; i++) if (bag.getItem(i)?.typeId === id) return i; return -1; };
const make = (id, i) => { const c = new ItemStack(id, 1); if (id.startsWith("rbtest:big_")) { c.setDynamicProperty(N, i + 1); const bar = c.getComponent("minecraft:durability"); if (bar) bar.damage = 25 * i; } return c; };
/** How many a script gets into a new one, before he does anything. addItem and not setItem: a new bundle has no slot 0 yet. */
function byScript(f) {
  const box = boxOf(new ItemStack(f.bag, 1));
  if (!box) return "no box";
  let n = 0;
  for (const [i, id] of f.items.entries()) { try { if (!box.addItem(make(id, i))) n++; } catch { break; } }
  return n;
}
const yes = (v) => (v === undefined ? "?" : +v);

const SAYS = {
  out: (t) => `Now take one charm back out of Pouch A by hand and leave it in your bag. Then try to put the dirt into Pouch A.${t.d.out ? "\n\nSeen: a charm came out." : ""}`,
  press: (t) => (t.d.use === undefined ? `Hold Pouch A, look at the sky and ${useWord(t.p)} once. Nothing should fall out.` : `Now crouch and ${useWord(t.p)} once with Pouch A.`),
};
const say = (t) => { const f = FILLS[t.d.step]; return f ? `Open your bag. Put ${f.what} into ${f.name} by hand, one after another, until it takes no more. Then open this book and press the answer.${t.d[t.d.step] ? `\n\nMost seen inside: ${t.d[t.d.step]}.` : ""}` : SAYS[t.d.step](t); };

export const byhand = {
  id: "byhand", name: "Pouch filled by hand", where: "one", minutes: 5, room: 8,
  intro: "Your idea: a pouch that works like a normal bundle, with room for three. You fill a few by hand, and the book counts.",
  start(t) {
    if (countOf(t.p, "minecraft:bundle") || countOf(t.p, DIRT)) { t.say("Put your own bundle and dirt in a chest first, then start this again."); return t.done("part"); }
    t.d.script = Object.fromEntries(Object.entries(FILLS).map(([k, f]) => { try { return [k, byScript(f)]; } catch { return [k, "no item"]; } }));
    t.every(4, () => look(t));
    go(t, "four");
  },
  lines(t) { return [say(t)]; },
  buttons(t) {
    const { step } = t.d;
    if (step === "out") return [...(t.d.out ? [] : [["The charm doesn't come out", () => { t.d.out = false; onward(t); }]]), ["The dirt doesn't go in", () => { t.d.dirt ??= false; onward(t); }]];
    return [[step === "press" ? "It doesn't work" : "It takes no more", () => { if (step === "press") t.d[t.d.use === undefined ? "use" : "crouch"] = false; onward(t); }]];
  },
  result(t) {
    const d = t.d, n = (k) => `${k} ${d[k] ?? "?"}`, tried = Object.keys(FILLS).filter((k) => d[k] !== undefined);
    const good = [d.four === 3, d.out, d.dirt === false, d.use, d.crouch, d.same === 3, d.bar === 3, d.small === 3, d.moj === 4], all = ["four", "out", "dirt", "use", "crouch", "same", "bar", "small", "moj"].every((k) => d[k] !== undefined);
    return { v: !all ? "part" : good.every(Boolean) ? "ok" : "bad",
      n: `${n("four")} out ${yes(d.out)} dirt ${yes(d.dirt)} L2 ${yes(d.use)} crouch ${yes(d.crouch)} | ${n("same")} in ${d.places ?? "?"} | ${n("bar")} kept ${yes(d.kept)}${d.nobar === undefined ? "" : ` ${n("nobar")} ${n("free")}`} | ${n("small")} | ${n("moj")} | script ${tried.map((k) => `${k} ${d.script[k]}`).join(", ")}${d.err ? ` | ${d.err}` : ""}` };
  },
  /** The press never reaches the bundle itself: it would throw a charm out. */
  beforeUse(t, ev) {
    if (!Object.values(FILLS).some((f) => f.bag === ev.itemStack?.typeId)) return;
    ev.cancel = true;
    if (t.d.step === "press" && ev.itemStack.typeId === P) t.pressed = t.p.isSneaking ? "crouch" : "use";
  },
};
function clear(t) { const bag = bagOf(t.p); for (let i = 0; i < bag.size; i++) if (ALL_IDS.has(bag.getItem(i)?.typeId)) bag.setItem(i, undefined); t.given.clear(); }
function go(t, step) {
  t.d.step = step; t.pressed = undefined; t.waits = false;
  const f = FILLS[step];
  if (f) {
    if (t.d.script[step] === "no item") { t.d[step] = 0; return onward(t); }   // the game refused the item's file
    clear(t); t.d[step] = 0;
    for (const x of [f.bag, ...f.items.map(make)]) t.give(x);
  } else if (step === "out") t.give(DIRT);
  t.save();
  return t.say(say(t));
}
/** The next step. Nothing to take out or press when nothing went in; nobar and free only when bar failed. */
function onward(t) {
  const d = t.d, skip = { out: !d.four, press: !d.four, nobar: d.bar === 3, free: d.bar === 3 };
  let i = ORDER.indexOf(d.step) + 1;
  while (skip[ORDER[i]]) i++;
  if (!ORDER[i]) return t.done();
  t.sound("random.levelup");
  return go(t, ORDER[i]);
}
function look(t) {
  const { d, p } = t, f = FILLS[d.step], id = f?.bag ?? P, slot = slotOf(p, id);
  if (slot < 0 || t.waits) return;   // on the cursor
  const now = inside(bagOf(p).getItem(slot)), n = sum(now);
  if (f) {
    if (n <= d[d.step]) return;
    d[d.step] = n;
    if (d.step === "same") d.places = now.length;
    if (d.step === "bar") d.kept = now.every((x) => x.getDynamicProperty(N) >= 1);
    t.good(`${n} inside`);
  } else if (d.step === "out") {
    if (now.some((x) => x.typeId === DIRT)) { d.dirt = true; t.bad("The dirt went in"); t.waits = true; t.later(30, () => onward(t)); } else if (!d.out && n < d.four && four.some((x) => slotOf(p, x) >= 0)) { d.out = true; t.good("One came out"); }
  } else if (t.pressed) {
    const what = t.pressed; t.pressed = undefined;
    if (what === "crouch" && d.use === undefined) return;
    if (what === "use") { t.waits = true; t.later(10, () => { t.waits = false; d.use = same(t, now); if (d.use) t.good("Nothing fell out"); else t.bad("Something fell out"); t.say(say(t)); }); } else shift(t, now);
  }
}
const names = (list) => list.flatMap((x) => Array(x.amount).fill(x.typeId)).sort().join();
const same = (t, list) => { const s = slotOf(t.p, P); return s >= 0 && names(inside(bagOf(t.p).getItem(s))) === names(list); };
/** Crouch: a script takes one out, then puts it back. Always a new pouch with everything inside, never a change in the one he holds. */
function shift(t, list) {
  const put = (some) => { const stack = new ItemStack(P, 1), box = boxOf(stack), s = slotOf(t.p, P); for (const x of some) box.addItem(x); if (s >= 0) bagOf(t.p).setItem(s, stack); };
  const tryPut = (some) => { try { put(some); } catch (e) { t.d.err ??= String(e?.reason ?? e?.name ?? e).slice(0, 40); } };
  const fewer = list.slice(0, -1);
  t.waits = true;
  tryPut(fewer);
  t.later(10, () => {
    const out = same(t, fewer);
    tryPut(list);
    t.later(10, () => { t.d.crouch = out && same(t, list); if (t.d.crouch) t.good("One out and back in"); else t.bad("It didn't come back right"); t.later(20, () => onward(t)); });
  });
}
