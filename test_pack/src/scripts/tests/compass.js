// 15. The Star Compass whose needle turns toward your bed: 16 items, swapped in the bag as you turn (engine/compass.js, put in by build.py;
// not in Runebound yet). Only the game shows whether the arm dips or the name pops up at every swap.
import { world } from "@minecraft/server";
import { plainTrinket } from "../engine/compass.js";
import { bagOf, inputOf, useWord } from "./kit.js";

const COMPASS = "mcrpg:star_compass", ENOUGH = 12;   // of 16 needles in one turn: a quick turn skips a few
const SAY = {
  turn: () => "The red pillar stands where your bed is, for this test. Hold the compass, watch its needle and your arm, and turn around slowly once.",
  walk: () => "Now walk once around the red pillar with the compass in your hand.",
  bar: () => "Pick another place in your hotbar, and turn around once more. Watch the compass in the hotbar.",
  use: (t) => `Hold the compass again, look at the sky and ${useWord(t.p)}. It tells you how far your bed is.`,
  spin: () => "Now you have no bed. Keep the compass in your hand for 5 seconds: the needle should spin.",
};
const ORDER = Object.keys(SAY), stepsOf = (t) => (t.test === arm ? ["walk"] : ORDER), yes = (v) => (v === undefined ? "?" : +v);

const compass = {
  id: "compass", name: "Star Compass needle", where: "both", minutes: 2,
  intro: "The Star Compass's needle turns toward your bed now. Does it feel right in your hand and in the hotbar?",
  resume: () => true,   // his own bed has to come back, also when he leaves in the middle
  start(t) {
    t.survive();
    const at = t.pillar = t.spot(20), was = t.p.getSpawnPoint();
    for (let y = 0; y < 3; y++) t.put("minecraft:red_wool", { ...at, y: at.y + y });
    t.d.at = at;
    t.d.bed = was ? { x: was.x, y: was.y, z: was.z, dim: was.dimension.id } : null;
    t.save();
    t.p.setSpawnPoint({ dimension: t.p.dimension, x: Math.floor(at.x), y: at.y, z: Math.floor(at.z) });
    t.hold(COMPASS);
    t.swaps = [];
    t.every(1, () => look(t));
    go(t, stepsOf(t)[0]);
  },
  back(t) {
    t.given = new Map([[COMPASS, 1]]);
    t.placed = [0, 1, 2].map((y) => ({ dim: t.p.dimension, at: { ...t.d.at, y: t.d.at.y + y } }));
    t.say("You left during this test. Your own bed is back, so start it again from the book.");
    t.done();
  },
  finish(t) {
    const b = t.d.bed;
    if (b !== undefined) t.p.setSpawnPoint(b ? { x: b.x, y: b.y, z: b.z, dimension: world.getDimension(b.dim) } : undefined);
  },
  lines(t) { return [t.test === arm ? "" : `Step ${ORDER.indexOf(t.d.step) + 1} of ${ORDER.length}`, SAY[t.d.step](t)]; },
  buttons(t) { return [["It doesn't work", () => { t.d.no = [...(t.d.no ?? []), t.d.step]; next(t); }], ["Skip this step", () => next(t)]]; },
  result(t) {
    const d = t.d, asked = [d.points, d.arm, d.name === undefined ? undefined : !d.name, d.spins], done = [d.turn, d.walk, d.bar, d.use];
    return { v: d.no || asked.includes(false) || d.most > 1 ? "bad" : asked.includes(undefined) || done.includes(undefined) ? "part" : "ok",
      n: `turn ${d.turn ?? "?"} walk ${yes(d.walk)} bar ${d.bar ?? "?"} use ${yes(d.use)} | points ${yes(d.points)} arm-still ${yes(d.arm)} name-pops ${yes(d.name)} spins ${yes(d.spins)} | swaps ${d.fast ?? 0}/s in bag ${d.least ?? "?"}-${d.most ?? "?"} ${inputOf(t.p)}${d.no ? ` no: ${d.no.join(",")}` : ""}` };
  },
  use(t, ev) { if (t.d.step === "use" && plainTrinket(ev.itemStack?.typeId) === COMPASS) { t.d.use = true; t.good("Seen"); t.later(40, () => t.d.step === "use" && next(t)); } },
};
export default compass;
/** The short second try: does the arm stay still, and does the compass still look right now that it's a model on the arm (0.66.0)? */
export const arm = { ...compass, id: "arm", name: "Star Compass in your hand", where: "one", minutes: 1, intro: "Your arm moved each time the needle turned. The compass is held in a new way now: does it stay still?",
  result(t) { const { d } = t, asked = [d.points, d.arm, d.looks]; return { v: d.no || asked.includes(false) ? "bad" : asked.includes(undefined) ? "part" : "ok", n: `points ${yes(d.points)} arm-still ${yes(d.arm)} looks ${yes(d.looks)} | swaps ${d.fast ?? 0}/s in bag ${d.least ?? "?"}-${d.most ?? "?"} ${inputOf(t.p)}` }; } };

function go(t, step) {
  t.d.step = step; t.seen = new Set(); t.held = 0; t.waiting = false;
  if (step === "spin") t.p.setSpawnPoint(undefined);
  t.say(SAY[step](t));
}
function next(t) {
  t.question = undefined;
  const steps = stepsOf(t), step = steps[steps.indexOf(t.d.step) + 1];
  if (!step) return t.done();
  t.sound("random.levelup");
  return go(t, step);
}
/** Every tick: which needle the compass shows, how often it changes, and that there's never more than one. */
function look(t) {
  const { d, p } = t, bag = bagOf(p), now = t.now(), step = d.step;
  let slot = -1, n = 0, id = "";
  for (let i = 0; i < bag.size; i++) { const it = bag.getItem(i); if (plainTrinket(it?.typeId) === COMPASS) { n += it.amount; if (slot !== p.selectedSlotIndex) { slot = i; id = it.typeId; } } }
  d.most = Math.max(d.most ?? 0, n); d.least = Math.min(d.least ?? 1, n);   // 0: he carries it with the cursor, or threw it
  if (!n) return;
  if (t.last && id !== t.last) t.swaps.push(now);
  t.last = id;
  t.swaps = t.swaps.filter((x) => now - x < 20);
  d.fast = Math.max(d.fast ?? 0, t.swaps.length);
  if (t.waiting) return;
  const inHand = slot === p.selectedSlotIndex;
  if (inHand !== (step !== "bar") || (step === "bar" && slot > 8)) return;
  if (step === "walk") {
    const x = p.location.x - t.pillar.x, z = p.location.z - t.pillar.z;
    if (Math.hypot(x, z) > 1.2) t.seen.add(Math.floor((Math.atan2(z, x) / Math.PI + 1) * 4) % 8);
    if (t.seen.size < 8) return;
    d.walk = true; t.waiting = true;
    t.ask("Did the needle point at the red pillar, and keep up as you turned and walked?", "Yes", "No", (a) => {
      d.points = a;
      t.ask("Did your arm stay still while the needle turned?", "Yes, still", "No, it moved", (b) => {
        d.arm = b;
        if (t.test === arm) return t.ask("Does the compass itself look right in your hand?", "Yes", "No", (c) => { d.looks = c; next(t); });
        return t.ask("Did the name Star Compass keep popping up above the hotbar?", "Yes, it kept popping up", "No", (c) => { d.name = c; next(t); });
      });
    });
    return;
  }
  if (id !== COMPASS) t.seen.add(id);
  if (step === "spin") {
    if (++t.held < 100) return;
    t.waiting = true;
    t.ask("Does the needle spin, now that you have no bed?", "Yes", "No", (a) => { d.spins = a; next(t); });
  } else if (step !== "use" && t.seen.size >= ENOUGH && ++t.held > 20) { d[step] = t.seen.size; next(t); }
}
