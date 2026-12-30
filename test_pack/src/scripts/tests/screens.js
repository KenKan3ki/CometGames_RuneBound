// 8. The Arcane Table. 9. The Kitchen Counter and the Scribing Desk. The scripts see every press; only the person can see the screen itself.
import { T, __test as tableTest } from "../engine/arcane_table.js";
import { get, typeIdOf } from "../engine/registry.js";
import { readGear } from "../engine/gear.js";
import { __test as kitchen } from "../food/counter.js";
import { dishOf } from "../food/kitchen.js";
import { __test as desk } from "../skills/scribing_desk.js";
import { writing } from "../skills/desk_recipes.js";
import { bagOf, countOf, inputOf } from "./kit.js";

const SWORD = "minecraft:iron_sword", HELMET = "minecraft:iron_helmet", SCROLLS = ["twin_cut", "cleave"];
/** The questions at the end: first what John saw go wrong on this screen, then the rest. key: [question, yes, no] */
const LOOKS = "Did the screen look right? Nothing cut off, nothing on top of something else.";
/** A list of things to do in any order: { id: [what to do, is it done?] }. Each is ticked off when the script sees it. */
function checklist(t, list) {
  t.d.ok ??= [];
  t.every(2, () => {
    if (t.asked) return;
    for (const [id, [, done]] of Object.entries(list)) if (!t.d.ok.includes(id) && done()) { t.d.ok.push(id); t.d.by = inputOf(t.p); t.good(`Seen: ${t.d.ok.length} of ${Object.keys(list).length}`); }
    if (t.d.ok.length >= Object.keys(list).length) { t.asked = true; t.say("§aThat's everything.§r Close the screen."); looks(t, 40); }
  });
  t.list = list;
}
function looks(t, wait = 1) {
  t.asked = true;
  t.later(wait, () => t.ask(t.test.first, "Yes", "No", (a) => { t.d.first = a; t.ask(LOOKS, "It looked right", "Something was off", (y) => { t.d.looks = y; t.done(); }); }));
}
const shown = (t) => Object.entries(t.list ?? {}).map(([id, [text]]) => `${t.d.ok.includes(id) ? "§2[x]" : "§8[  ]"} ${text}§r`);
const verdict = (t) => {
  const left = Object.keys(t.list ?? {}).filter((id) => !t.d.ok.includes(id));
  return { v: t.d.looks === undefined ? "part" : left.length || !t.d.looks || !t.d.first ? "bad" : "ok", n: `${t.d.ok?.length ?? 0} presses seen${left.length ? `, not: ${left.join(", ")}` : ""}, ${t.test.id === "table" ? "still" : "tabs"} ${t.d.first === undefined ? "?" : +t.d.first} looks ${t.d.looks === undefined ? "?" : +t.d.looks} ${t.d.by ?? "?"}` };
};
const stuck = (t) => [["The rest doesn't work", () => looks(t)]];

export const table = {
  id: "table", name: "Arcane Table", where: "both", minutes: 2, first: "Did the screen stay still when you picked something up or put it down, with no blink?",
  intro: "Do the presses work, and does the screen fit? You get a table, a sword, a helmet and two scrolls.",
  start(t) {
    t.be("fighter");
    t.put("mcrpg:arcane_table", t.spot(2));
    t.hold(SWORD); t.give(HELMET);
    for (const id of SCROLLS) t.give(typeIdOf(id));
    const session = () => tableTest.sessionOf(t.p), seen = () => session()?.drawn?.some(Boolean);
    const bound = () => { const bag = bagOf(t.p); for (let i = 0; i < bag.size; i++) { const it = bag.getItem(i); if (it?.typeId === SWORD) return Object.values(readGear(it, "hand").binds).flat().filter(Boolean).length; } return 0; };
    checklist(t, {
      open: ["Open the Arcane Table", () => !!seen()],
      put: ["Put a scroll on the sword", () => { const n = bound(); if (n) t.had = n; return n > 0; }],
      take: ["Take a scroll off the sword again", () => t.d.ok.includes("put") && (t.most = Math.max(t.most ?? 0, bound())) > bound()],
      row: ["Press another trigger, or Seals", () => (session()?.view ?? 0) > 0],
      helmet: ["Press the helmet in the list of your gear", () => !!t.pressed && session()?.ref?.typeId === HELMET],
    });
    t.say("Open the Arcane Table in front of you and do what the test book lists. You can do it in any order.");
  },
  /** A press sends the picture to the bag. Only that counts: with the helmet in his hand the table opens on it by itself (John, Dec 30). */
  bagged(t, ev) { const it = ev.itemStack; if (it?.typeId === HELMET && [...Array(9).keys()].some((k) => it.nameTag?.includes(tableTest.tok(T.worn + k)))) t.pressed = true; },
  lines: shown, buttons: stuck, result: verdict,
};

export const crafting = {
  id: "crafting", name: "Kitchen and desk", where: "both", minutes: 3, first: "In the Kitchen Counter, do the tabs and the button above the list change what the list shows?",
  intro: "Their recipe lists scroll now. The Kitchen Counter and the Scribing Desk, with what you need for one sandwich and one scroll.",
  start(t) {
    t.be("fighter");
    const sandwich = dishOf("mcrpg:cheese_sandwich"), scroll = get(SCROLLS[1]);
    t.put("mcrpg:kitchen_counter", t.spot(2, -1, true)); t.put("mcrpg:scribing_desk", t.spot(2, 1, true));
    for (const [id, n] of sandwich.needs) t.give(id, n * 2);
    for (const [id, n] of writing(scroll).needs) t.give(id, n * 2);
    const using = (m, id) => { const b = m.using.get(t.p.id); return b?.isValid && b.typeId === id ? m.stateOf(b) : undefined; };
    const cook = () => using(kitchen, "mcrpg:kitchen_counter"), write = () => using(desk, "mcrpg:scribing_desk");
    checklist(t, {
      dish: ["Kitchen: press Cheese Sandwich in the list", () => cook()?.pin?.id === sandwich.id],
      meal: ["Kitchen: press the finished sandwich", () => countOf(t.p, sandwich.id) > 0],
      sweet: ["Kitchen: scroll down to Sweets and press one. Try the tabs and the button too", () => cook()?.pin?.kind === "sweet"],
      recipe: ["Desk: press Cleave in the list", () => write()?.pin?.def?.id === scroll.id],
      scroll: ["Desk: press the finished scroll", () => countOf(t.p, typeIdOf(scroll.id)) > 0],
      last: ["Desk: scroll all the way down and press a scroll in the last row", () => { const s = write(), k = s?.list?.skills ?? []; return !!s?.pin && k.length > 14 && k.indexOf(s.pin) >= k.length - 7; }],
      line: ["Desk: press the line Every class in the list", () => write()?.open === "every"],
    });
    t.given.set(sandwich.id, 9); t.given.set(typeIdOf(scroll.id), 9);   // what they make goes away as well
    t.say("Open the counter on the left, then the desk on the right, and do what the test book lists.");
  },
  lines: shown, buttons: stuck, result: verdict,
};
