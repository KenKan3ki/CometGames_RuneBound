// The Trinket Pouch, after John's try on the PS5 (1.0.8): "i couldnt put any trinkets inside of it". Why: ../docs/plans/trinket-pouch.md.
//   bags: which of our four values makes the bag screen refuse a charm? Seven bags, one charm in each. The scripts try the same first, by themselves.
//   pouch: the way round: a script moves the charms, he only presses. The same with a plain item (bag G) that keeps its charms as text.
import { ItemStack } from "@minecraft/server";
import { attempt, bagOf, countOf, useWord } from "./kit.js";

const CHARMS = ["rbtest:charm_red", "rbtest:charm_blue", "rbtest:charm_gold"], N = "rbtest:n", RED = CHARMS[0];
const boxOf = (stack) => { try { return stack?.getComponent("minecraft:inventory")?.container; } catch { return undefined; } };
const inside = (stack) => { const box = boxOf(stack), out = []; for (let i = 0; i < (box?.size ?? 0); i++) { const it = box.getItem(i); if (it) out.push(it); } return out; };
const slotOf = (p, id) => { const bag = bagOf(p); for (let i = 0; i < bag.size; i++) if (bag.getItem(i)?.typeId === id) return i; return -1; };
const yes = (v) => (v === undefined ? "?" : +v);

// ---------------------------------------------------------------- seven bags
/** letter: item. 1 is Minecraft's own; A is a copy of it; B to E change one value; F is the pouch of 1.0.8 (build.py). */
const BAGS = { 1: "minecraft:bundle", A: "rbtest:bag_a", B: "rbtest:bag_b", C: "rbtest:bag_c", D: "rbtest:bag_d", E: "rbtest:bag_e", F: "rbtest:bag_f" };
const LOOSE = { charm: "rbtest:charm_plain", stack: "rbtest:charm_stack", dirt: "minecraft:dirt" };   // when even Minecraft's own bundle refuses: no modifier, stacks to 16, a block
const BAG_SAYS = {
  look: () => "Open your bag, and look at the brown Bundle, then at the white Bag F. Both are empty. Do they have the same bar under their names? Press the answer in this book.",
  put: (t) => `Open your bag, and try to put one Red Charm into each of the 7 bags. If a bag doesn't take it, go on with the next.${t.d.took.length ? `\n\nIt went into: ${t.d.took.map(nameOf).join(", ")}.` : ""}`,
  plain: () => "Now try to put these three into the brown Bundle, one after another: the Plain Charm, the Small Charm and the dirt.",
};
const nameOf = (k) => (k === "1" ? "Bundle" : `Bag ${k}`);
/** What the rules say, before he does anything: does a script get a charm into this bag? */
function probe(id) {
  const box = boxOf(new ItemStack(id, 1));
  if (!box) return "no box";
  const r = attempt("rules", () => box.containerRules);
  console.warn(`[test] ${id}: rules ${JSON.stringify(r)}`);
  try { box.setItem(0, new ItemStack(RED, 1)); } catch (e) { return String(e?.reason ?? e?.name ?? e).slice(0, 24); }
  return box.getItem(0) ? "ok" : "gone";
}
export const bags = {
  id: "bags", name: "Seven bags", where: "one", minutes: 2, room: 17,
  intro: "On your PS5 no charm went into the Trinket Pouch. These seven bags each differ a little, so the ones that take a charm show why.",
  start(t) {
    if (countOf(t.p, "minecraft:bundle")) { t.say("Put your own bundle in a chest first, then start this again."); return t.done("part"); }
    Object.assign(t.d, { step: "look", took: [], loose: [] });
    t.d.script = Object.entries(BAGS).map(([k, id]) => [k, attempt(id, () => probe(id)) ?? "no item"]);
    t.d.weight = attempt("weight", () => new ItemStack(RED, 1).weight);
    for (const id of Object.values(BAGS)) attempt(id, () => t.give(id));
    for (let i = 0; i < 7; i++) t.give(RED);
    t.every(4, () => lookBags(t));
    t.say(BAG_SAYS.look());
  },
  lines(t) { return [BAG_SAYS[t.d.step](t)]; },
  buttons(t) {
    if (t.d.step === "look") return [["The same bar", () => bagStep(t, true)], ["Not the same", () => bagStep(t, false)]];
    return [[t.d.step === "put" ? "The others don't take it" : "That's all that went in", () => bagsDone(t)]];
  },
  result(t) {
    const d = t.d, no = Object.keys(BAGS).filter((k) => !d.took.includes(k)), script = d.script.filter(([, r]) => r !== "ok").map(([k, r]) => `${k} ${r}`);
    return { v: d.step !== "end" ? "part" : no.length ? "bad" : "ok",
      n: `takes ${d.took.join("") || "none"} refuses ${no.join("") || "none"} | same bar ${yes(d.bar)} | script ${script.join(", ") || "all"} weight ${d.weight ?? "?"}${d.plain ? ` | in 1: ${d.loose.join(",") || "nothing"}` : ""}` };
  },
};
function bagStep(t, same) { t.d.bar = same; t.d.step = "put"; t.say(BAG_SAYS.put(t)); }
function bagsDone(t) {
  const { d } = t;
  if (d.step === "put" && !d.took.includes("1") && !d.took.includes("A")) { d.step = "plain"; d.plain = true; for (const id of Object.values(LOOSE)) t.give(id); t.say(BAG_SAYS.plain()); return; }
  d.step = "end"; t.done();
}
function lookBags(t) {
  const { d, p } = t, bag = bagOf(p);
  for (let i = 0; i < bag.size; i++) {
    const stack = bag.getItem(i), k = Object.keys(BAGS).find((x) => BAGS[x] === stack?.typeId);
    if (!k) continue;
    const ids = inside(stack).map((x) => x.typeId);
    if (ids.includes(RED) && !d.took.includes(k)) { d.took.push(k); t.good(`${nameOf(k)} takes it (${d.took.length} of 7)`); }
    if (k === "1" && d.plain) for (const [w, id] of Object.entries(LOOSE)) if (ids.includes(id) && !d.loose.includes(w)) { d.loose.push(w); t.good("It went in"); }
  }
  if (d.step === "put" && d.took.length === 7) bagsDone(t);
  else if (d.step === "plain" && d.loose.length === 3) bagsDone(t);
}

// ---------------------------------------------------------------- the way round: a script moves them
const WANT = Object.fromEntries(CHARMS.map((id, i) => [id, 7 + i]));   // the number each charm carries
const KIND = {
  A: { id: "rbtest:bag_a", read: (stack) => inside(stack).map((c) => [c.typeId, c.getDynamicProperty(N)]), fill(stack, list) { const box = boxOf(stack); for (const [id, n] of list) box.addItem(charm(id, n)); } },
  G: { id: "rbtest:bag_g", read: (stack) => JSON.parse(String(stack.getDynamicProperty(N) ?? "[]")), fill(stack, list) { stack.setDynamicProperty(N, JSON.stringify(list)); } },
};
const charm = (id, n) => { const c = new ItemStack(id, 1); c.setDynamicProperty(N, n); return c; };
const same = (list) => list.length === 3 && CHARMS.every((id) => list.some(([x, n]) => x === id && n === WANT[id]));
/** What's in his pouch now: [[charm, number]], or undefined when he has no pouch. */
const held = (t, k) => { const slot = slotOf(t.p, KIND[k].id); return slot < 0 ? undefined : { slot, list: KIND[k].read(bagOf(t.p).getItem(slot)) }; };
/** Always a new pouch with everything inside, never a change in the one he holds. */
function rebuild(t, k, slot, list) { const stack = new ItemStack(KIND[k].id, 1); KIND[k].fill(stack, list); bagOf(t.p).setItem(slot, stack); }

const PRESS = {
  in: (t, k) => `Hold ${nameOf(k)}, crouch and ${useWord(t.p)} three times. Each press should move one charm from your bag into it.`,
  use: (t) => `Stop crouching, look at the sky and ${useWord(t.p)} twice. Nothing should fall out.`,
  out: (t, k) => `Crouch and ${useWord(t.p)} once with ${nameOf(k)}. One charm should come back out.`,
  drop: (_t, k) => `Throw ${nameOf(k)} on the ground, then pick it up again.`,
  rejoin: () => "Last part: leave the world, then come back in. The book does the rest.",
};
const ORDER = ["A in", "A use", "A out", "A drop", "G in", "G out", "G drop", "G rejoin"], partsOf = (t) => t.d.step.split(" ");
const sayPouch = (t) => { const [k, what] = partsOf(t); return PRESS[what](t, k); };

export const pouch = {
  id: "pouch", name: "Trinket Pouch by button", where: "both", minutes: 3,
  intro: "Another way to fill the pouch: no dragging, only a button. First with a real bundle, then with a plain bag.",
  resume: (d) => d.step === "G rejoin",
  start(t) { Object.assign(t.d, { A: {}, G: {} }); t.every(2, () => watchPouch(t)); goPouch(t, ORDER[0]); },
  back(t) {
    t.given = new Map([[KIND.A.id, 1], [KIND.G.id, 1], ...CHARMS.map((id) => /** @type {[string, number]} */ ([id, 2]))]);
    for (const k of ["A", "G"]) if (t.d[k].full) t.d[k].rejoin = same(held(t, k)?.list ?? []);
    t.done();
  },
  lines(t) { return [`Step ${ORDER.indexOf(t.d.step) + 1} of ${ORDER.length}`, sayPouch(t)]; },
  buttons(t) { return partsOf(t)[1] === "rejoin" ? [] : [["It doesn't work", () => { const [k, what] = partsOf(t); t.d[k][what] = false; onward(t); }], ["Skip this step", () => onward(t)]]; },
  result(t) {
    const line = (k, keys) => `${k} ${keys.map((x) => `${x} ${yes(t.d[k][x])}`).join(" ")}`, all = [...["in", "use", "cancel", "out", "drop", "rejoin"].map((x) => t.d.A[x]), ...["in", "out", "drop", "rejoin"].map((x) => t.d.G[x])];
    return { v: all.includes(false) ? "bad" : all.includes(undefined) ? "part" : "ok", n: `${line("A", ["in", "use", "cancel", "out", "drop", "rejoin"])} | ${line("G", ["in", "out", "drop", "rejoin"])}${t.d.err ? ` | ${t.d.err}` : ""}` };
  },
  /** Only looks and cancels here; watchPouch does the work. The first plain press goes to the bundle itself. */
  beforeUse(t, ev) {
    const [k, what] = partsOf(t);
    if (ev.itemStack?.typeId !== KIND[k].id || what === "drop" || what === "rejoin") return;
    if (what !== "use" || t.presses) ev.cancel = true;
    if (t.p.isSneaking === (what !== "use")) t.pressed = true;
  },
};
function goPouch(t, step) {
  t.d.step = step; t.pressed = false; t.presses = 0; t.gone = 0; t.waits = false;
  const [k, what] = partsOf(t), bag = bagOf(t.p);
  if (what === "in") {
    t.slot = undefined;   // bag A stays where it is
    t.hold(KIND[k].id);
    for (let i = 0; i < bag.size; i++) if (CHARMS.includes(bag.getItem(i)?.typeId)) bag.setItem(i, undefined);
    for (const id of CHARMS) t.give(charm(id, WANT[id]));
  }
  t.save();
  t.say(sayPouch(t));
}
/** The next step. A step that needs a full pouch is left out (and stays "?") when this one couldn't be filled. */
function onward(t) {
  let i = ORDER.indexOf(t.d.step) + 1;
  while (ORDER[i] && !/ (in|rejoin)$/.test(ORDER[i]) && !t.d[ORDER[i][0]].full) i++;
  if (!ORDER[i] || (ORDER[i] === "G rejoin" && !t.d.A.full && !t.d.G.full)) return t.done();
  t.sound("random.levelup");
  return goPouch(t, ORDER[i]);
}
const soon = (t) => { t.waits = true; t.later(30, () => onward(t)); };
function watchPouch(t) {
  const [k, what] = partsOf(t), d = t.d[k], bag = bagOf(t.p), now = held(t, k), press = t.pressed;
  t.pressed = false;
  if (t.waits || what === "rejoin") return;
  if (what === "drop") {   // gone from the bag for a moment, then back: thrown and picked up
    if (!now) { t.gone++; return; }
    if (t.gone < 2) { t.gone = 0; return; }
    d.drop = same(now.list); d.full = d.drop;
    if (d.drop) t.good("Everything is still in it"); else t.bad("It lost something");
    return soon(t);
  }
  if (!press || !now) return;
  t.presses++;
  if (what === "in") {
    const from = [...Array(bag.size).keys()].find((i) => CHARMS.includes(bag.getItem(i)?.typeId));
    if (from === undefined) return;
    const c = bag.getItem(from), list = [...now.list, [c.typeId, c.getDynamicProperty(N)]];
    try { rebuild(t, k, now.slot, list); } catch (e) { t.d.err ??= String(e?.reason ?? e).slice(0, 40); }
    if (held(t, k)?.list.length !== list.length) { d.in = false; t.bad("It didn't go in"); return soon(t); }
    bag.setItem(from, undefined);   // only once it's in
    t.good(`${list.length} of 3 in the bag`);
    if (list.length === 3) { t.waits = true; t.later(20, () => { d.in = d.full = same(held(t, k)?.list ?? []); if (!d.in) t.bad("The charms changed"); soon(t); }); }
  } else if (what === "use") {
    const which = t.presses === 1 ? "use" : "cancel";
    t.waits = true;
    t.later(10, () => {
      const left = held(t, k); t.waits = false;
      d[which] = same(left?.list ?? []);
      if (d[which]) t.good(`Seen: ${t.presses} of 2`); else { t.bad("Something fell out"); if (left) { drain(t); rebuild(t, k, left.slot, Object.entries(WANT)); } }
      if (which === "cancel") soon(t);
    });
  } else {
    const [id, n] = now.list.at(-1) ?? [];
    if (!id) return;
    rebuild(t, k, now.slot, now.list.slice(0, -1));
    t.give(charm(id, n));
    const at = slotOf(t.p, id), back = held(t, k);
    d.out = back?.list.length === 2 && at >= 0 && bag.getItem(at).getDynamicProperty(N) === n;
    if (d.out) t.good("One came out, with its number"); else t.bad("It didn't come out right");
    t.later(25, () => { const l = held(t, k); drain(t); if (l) rebuild(t, k, l.slot, Object.entries(WANT)); });   // full again for the next step
    soon(t);
  }
}
/** Loose charms go, in the bag and on the ground, so there are never more than three. */
function drain(t) {
  const bag = bagOf(t.p);
  for (let i = 0; i < bag.size; i++) if (CHARMS.includes(bag.getItem(i)?.typeId)) bag.setItem(i, undefined);
  for (const e of t.p.dimension.getEntities({ type: "minecraft:item", location: t.p.location, maxDistance: 24 })) if (CHARMS.includes(e.getComponent("minecraft:item")?.itemStack.typeId)) e.remove();
}
