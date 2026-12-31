// The test book: pick a test, it sets everything up, watches, asks what only a person can see, and keeps the results.
// Results are kept per player and per kind of device (phone, console, PC), so the same world can be used on both.
import { Difficulty, ItemStack, system, world } from "@minecraft/server";
import { ActionFormData, FormCancelationReason } from "@minecraft/server-ui";
import { classOf, hasStarted, markStarted } from "../engine/classes.js";
import { BOOK, T, attempt, bagOf, deviceOf, inputOf } from "./kit.js";
import fishing from "./fishing.js";
import { bags, pouch } from "./pouch.js";
import { byhand } from "./byhand.js";
import { PACK, WHICH } from "./which.js";
import { hammer, hold } from "./weapons.js";
import { manta, modes, strikes, watch } from "./summons.js";
import fly from "./fly.js";
import { crafting, table } from "./screens.js";
import { bear, fathom, models, tools } from "./looks.js";
import trinkets from "./trinkets.js";
import compass, { arm } from "./compass.js";
import { armor, recipes, seals } from "./bonuses.js";
import { grapple } from "./grapple.js";
import { taunt } from "./taunt.js";
import { airship, plane } from "./ships.js";

/** Every test there is. byhand, recipes, bear, arm and strikes are the short second tries of pouch, armor, models, compass and watch; grapple is the Vine Hook of 0.69.0, taunt the Vanguard's of 0.72.0, plane and airship need a Runebound with the ships in it. */
export const ALL = [fishing, bags, pouch, byhand, hold, hammer, manta, modes, watch, strikes, fly, table, crafting, models, bear, fathom, tools, trinkets, compass, arm, armor, recipes, seals, grapple, taunt, plane, airship];
/** The ones in this pack, in this order (build.py). A list of its own is for one device. */
export const TESTS = WHICH ? WHICH.map((id) => Object.assign(ALL.find((x) => x.id === id), { where: "one" })) : ALL.filter((x) => ![byhand, bear, arm, recipes, strikes, grapple, taunt, plane, airship].includes(x));
const RESULTS = "§r§b§t§r";   // the wide page (resource_pack/ui/server_form.json, written by build.py)
const MARK = { ok: "§2works§r", bad: "§4problem§r", part: "§6not finished§r", skip: "§8skipped§r" };

// ---------------------------------------------------------------- what's kept
const read = (o, key) => { try { return JSON.parse(String(o.getDynamicProperty(key) ?? "null")); } catch { return null; } };
const keyFor = (dev) => `rbtest:results_${PACK}_${dev}`   /* results of an older pack in the same world don't count */, CURRENT = "rbtest:current";
export const resultsOf = (p, dev = deviceOf(p)) => read(p, keyFor(dev)) ?? {};
const running = new Map();   // player id -> T
export const current = (p) => running.get(p?.id);

T.prototype.save = function save() { attempt("save", () => this.p.setDynamicProperty(CURRENT, JSON.stringify({ id: this.test.id, d: this.d }))); };
T.prototype.done = function done(as) {
  if (this.over) return;
  const { p, test } = this, r = as ? { v: as, n: "" } : attempt("result", () => test.result(this)) ?? { v: "bad", n: "the test itself failed" };
  attempt("finish", () => test.finish?.(this));
  this.end();
  running.delete(p.id);
  if (!p.isValid) return;
  p.setDynamicProperty(CURRENT, undefined);
  const dev = deviceOf(p), all = resultsOf(p, dev);
  all[test.id] = r;
  p.setDynamicProperty(keyFor(dev), JSON.stringify(all));
  console.warn(`[test] ${dev} ${TESTS.indexOf(test) + 1} ${test.id}: ${r.v} ${r.n}`);
  if (as) return;
  this.say(`${test.name}: ${MARK[r.v]}.`);
  this.sound(r.v === "ok" ? "random.levelup" : "note.bass");
  system.runTimeout(() => { if (p.isValid && !current(p)) attempt("after", () => after(p, test)); }, 30);
};
/** A question for the person. If they close it, the book asks it again. */
T.prototype.ask = function ask(text, yes, no, then) {
  this.question = () => form(this.p, this.test.name, text, [[yes, () => { this.question = undefined; then(true); }], [no, () => { this.question = undefined; then(false); }]], () => this.say("Open the test book to answer the question."));
  attempt("ask", this.question);
};
/** Which of these looked wrong? Press as many as you like. */
T.prototype.pick = function pick(text, names, then) {
  const wrong = [];
  const list = () => form(this.p, this.test.name, `Press every one that looked wrong.${wrong.length ? `\n\nSo far: ${wrong.join(", ")}` : ""}`, [["That's all", () => { this.question = undefined; then(wrong); }], ...names.filter((x) => !wrong.includes(x)).map((x) => [x, () => { wrong.push(x); list(); }])], () => this.say("Open the test book to go on."));
  this.question = () => form(this.p, this.test.name, text, [["They all looked right", () => { this.question = undefined; then([]); }], ["Some looked wrong", () => { this.question = list; list(); }]], () => this.say("Open the test book to answer the question."));
  attempt("pick", this.question);
};

// ---------------------------------------------------------------- pages
/** Show a page. buttons: [[text, what it does]]. A screen that's still open (a chest, the chat) makes the game refuse it: try again for 20 seconds. */
const newest = new Map();   // player id -> the last page that was asked for: an older one that still waits gives up
async function form(p, title, body, buttons, closed) {
  const mine = (newest.get(p.id) ?? 0) + 1;
  newest.set(p.id, mine);
  const f = new ActionFormData().title(title).body(body);
  for (const [text] of buttons) f.button(text);
  for (let k = 0; k < 40 && p.isValid && newest.get(p.id) === mine; k++) {
    let r;
    try { r = await f.show(p); } catch (e) { console.warn(`[test] page: ${e}`); return; }
    if (r.canceled && r.cancelationReason === FormCancelationReason.UserBusy) { await new Promise((ok) => { system.runTimeout(() => ok(undefined), 10); }); continue; }
    if (r.canceled || r.selection === undefined) { closed?.(); return; }
    attempt(`page ${title}`, () => buttons[r.selection][1]());
    return;
  }
}
const nr = (test) => TESTS.indexOf(test) + 1;
/** Never a digit first: server_form.json compares the title, and the game seems to take "1. Fishing" for a number there. All screens showed at once (1.0.7, PS5). */
const titleOf = (test) => `Test ${nr(test)}: ${test.name}`;
const where = (test) => (test.where === "both" ? "do it on the phone and on the PS5" : "one device is enough");
/** Done here, or on another device when one is enough? */
function doneAt(p, test) {
  const here = resultsOf(p)[test.id];
  if (here) return here.v;
  if (test.where === "both") return undefined;
  return ["phone", "PS5", "PC"].map((dev) => resultsOf(p, dev)[test.id]?.v).find(Boolean);
}
const nextOf = (p, from = 0) => [...TESTS.slice(from), ...TESTS.slice(0, from)].find((x) => !doneAt(p, x));

export function openBook(p) {
  const t = current(p);
  if (t?.question) return attempt("ask", t.question);
  if (t) return testPage(p, t);
  if (!world.getDynamicProperty("rbtest:world")) return setUp(p);
  const next = nextOf(p), left = TESTS.filter((x) => !doneAt(p, x)), minutes = left.reduce((n, x) => n + x.minutes, 0);
  return form(p, "Runebound tests", next ? `${left.length} of ${TESTS.length} tests left on this ${deviceOf(p)}, about ${minutes} minutes. You can stop and come back at any time.` : `All done on this ${deviceOf(p)}. Open the results and send Claude a picture of that page, or two if you have to scroll.`, [
    ...(next ? [[`Next: ${nr(next)}. ${next.name}`, () => intro(p, next)]] : []),
    ["Results", () => results(p)],
    ...TESTS.map((x) => [`${nr(x)}. ${x.name}${x.where === "both" ? " (phone + PS5)" : ""}\n${MARK[doneAt(p, x)] ?? "§8not done yet§r"}`, () => intro(p, x)]),
  ]);
}
function setUp(p) {
  const ready = (calm) => {
    world.setDynamicProperty("rbtest:world", true);
    if (calm) {
      world.setDifficulty(Difficulty.Normal); world.setTimeOfDay(6000);
      Object.assign(world.gameRules, { doDayLightCycle: false, doWeatherCycle: false, doMobSpawning: false, keepInventory: true });
    } else if (world.getDifficulty() === Difficulty.Peaceful) p.sendMessage("§b[Test]§r This world is on Peaceful, so the husks would vanish. Set it to Normal in the settings.");
    openBook(p);
  };
  return form(p, "Runebound tests", "Is this a new world, just for the tests? Then I'll keep it day, stop wild mobs and let you keep your things.", [
    ["Yes, get it ready", () => ready(true)],
    ["No, leave my world as it is", () => ready(false)],
  ]);
}
function intro(p, test) {
  return form(p, titleOf(test), `${test.intro}\n\n§8About ${test.minutes} min, ${where(test)}.`, [
    ["Start", () => begin(p, test)],
    ["Skip this test", () => { const dev = deviceOf(p), all = resultsOf(p, dev); all[test.id] = { v: "skip", n: "" }; p.setDynamicProperty(keyFor(dev), JSON.stringify(all)); openBook(p); }],
    ["Back", () => openBook(p)],
  ]);
}
export function begin(p, test) {
  current(p)?.done("part");
  const bag = bagOf(p);
  const room = test.room ?? 8;
  if (bag.emptySlotsCount < room) return p.sendMessage(`§b[Test]§r Your bag is too full. Free ${room} places, then open the test book again.`);
  const t = new T(p, test);
  running.set(p.id, t);
  try { test.start(t); } catch (e) {
    console.warn(`[test] ${test.id}: ${e}\n${e?.stack ?? ""}`);
    t.done("part");
    return p.sendMessage(`§b[Test]§r §cThat couldn't start here (${String(e?.message ?? e).slice(0, 90)}).§r Stand on open, flat ground, look straight ahead and try again.`);
  }
  if (!t.over) t.say("Open the test book whenever you want to see this again.");
  return undefined;
}
function testPage(p, t) {
  const { test } = t, extra = attempt("buttons", () => test.buttons?.(t)) ?? [];
  return form(p, titleOf(test), (attempt("lines", () => test.lines(t)) ?? []).filter(Boolean).join("\n\n"), [
    ["Back to the game", () => {}],
    ...extra,
    ["Start this test again", () => { t.done("part"); begin(p, test); }],
    ["Stop here", () => t.done()],
  ]);
}
function after(p, test) {
  const next = nextOf(p, nr(test)), r = resultsOf(p)[test.id];
  return form(p, titleOf(test), `${MARK[r?.v] ?? ""}${r?.n ? `\n\n§8${r.n}` : ""}`, [
    next ? [`Next: ${nr(next)}. ${next.name}`, () => intro(p, next)] : ["All done: see the results", () => results(p)],
    ["Do this one again", () => begin(p, test)],
    ["All tests", () => openBook(p)],
  ]);
}
const NUMBERS = new Set(["fishing", "bags", "pouch", "byhand", "hammer", "trinkets", "bear", "recipes", "fly", "grapple", "taunt", "plane", "airship"]);   // their numbers matter even when they work
/** One line for each test. short: numbers only where they matter, so that all of it fits in one picture. */
export function resultLines(p, dev = deviceOf(p), short = false) {
  const r = resultsOf(p, dev);
  return TESTS.map((x) => { const { v, n } = r[x.id] ?? {}; return `${nr(x)}. ${x.name}: ${MARK[v] ?? "§8-§r"}${n && !(short && v === "ok" && !NUMBERS.has(x.id)) ? ` §8${n}§r` : ""}`; });
}
export function results(p) {
  const dev = deviceOf(p), text = resultLines(p, dev);
  console.warn(`[test] RESULTS on ${dev}\n${text.join("\n").replace(/§./g, "")}`);
  return form(p, `${RESULTS}Test results on this ${dev}`, resultLines(p, dev, true).join("\n"), [
    ["Close", () => {}],
    ["Write them in the chat", () => { for (const line of text) p.sendMessage(line); }],
    ["All tests", () => openBook(p)],
  ]);
}

// ---------------------------------------------------------------- what the game tells the running test
/** Every running test that has something to do for this event. */
const tell = (name, ev, mine) => { for (const t of [...running.values()]) if (!t.over && t.test[name] && (!mine || mine.id === t.p.id)) attempt(`${t.test.id} ${name}`, () => t.test[name](t, ev)); };
world.beforeEvents.itemUse.subscribe((ev) => tell("beforeUse", ev, ev.source));
world.afterEvents.itemUse.subscribe((ev) => {
  if (ev.itemStack?.typeId === BOOK) { const p = ev.source; return p.isSneaking && !current(p) ? results(p) : openBook(p); }
  return tell("use", ev, ev.source);
});
world.afterEvents.itemStartUse.subscribe((ev) => tell("startUse", ev, ev.source));
world.afterEvents.itemReleaseUse.subscribe((ev) => tell("releaseUse", ev, ev.source));
world.afterEvents.itemStopUse.subscribe((ev) => tell("stopUse", ev, ev.source));
world.afterEvents.playerInventoryItemChange.subscribe((ev) => tell("bagged", ev, ev.player));
world.afterEvents.entityHitEntity.subscribe((ev) => { if (ev.damagingEntity.typeId === "minecraft:player") tell("hit", ev, ev.damagingEntity); });
world.afterEvents.entityHurt.subscribe((ev) => { if (ev.hurtEntity?.isValid) tell("hurt", ev); });
world.afterEvents.entitySpawn.subscribe((ev) => { if (ev.entity?.isValid) tell("spawned", ev); });
world.afterEvents.entityDie.subscribe((ev) => {
  tell("died", ev);
  const t = ev.deadEntity.typeId === "minecraft:player" && current(ev.deadEntity);
  if (t) t.say("You died. The test goes on: open the test book, or start it again there.");
});
world.afterEvents.playerLeave.subscribe(({ playerId }) => { const t = running.get(playerId); if (t) { t.over = true; for (const id of t.runs) system.clearRun(id); running.delete(playerId); } });
world.afterEvents.playerSpawn.subscribe(({ player: p, initialSpawn }) => {
  if (!initialSpawn) return;
  if (!hasStarted(p) && !classOf(p)) markStarted(p);   // the tests pick the classes, so Runebound's own first question can wait
  system.runTimeout(() => {
    if (!p.isValid) return;
    const bag = bagOf(p);
    let has = false;
    for (let i = 0; i < bag.size; i++) has ||= bag.getItem(i)?.typeId === BOOK;
    if (!has) { const book = new ItemStack(BOOK, 1); book.keepOnDeath = true; if (bag.getItem(8)) bag.addItem(book); else bag.setItem(8, book); }
    p.sendMessage(`§b[Test]§r Hold the §etest book§r (last place of your hotbar) and use it.${inputOf(p) === "touch" ? " Tap and hold the screen." : ""}`);
    const was = read(p, CURRENT), test = ALL.find((x) => x.id === was?.id);
    if (!test) return;
    if (test.resume?.(was.d)) { const t = new T(p, test, was.d); running.set(p.id, t); attempt("back", () => test.back(t)); }
    else { p.setDynamicProperty(CURRENT, undefined); p.sendMessage(`§b[Test]§r You left during ${test.name}. Start it again from the book.`); }
  }, 100);
});
