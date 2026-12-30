// 14. Trinkets with charges (0.49.0). What the mock game can't show: the Echo Bell's marks on a wall, the charge bar,
// Conduit Power under water, and whether an item jumps in the hand when Runebound writes a returned charge on it.
import { chargesOf } from "../engine/charges.js";
import { TRINKETS } from "../engine/relics.js";
import { bagOf, DUMMY, useWord } from "./kit.js";

const BELL = "mcrpg:echo_bell", PEARL = "mcrpg:tide_pearl", HIGH = 6;
const ITEM = { bell: BELL, pearl: PEARL };
const SAY = {
  bell: (t) => `Stand still, look at the stone tower and ${useWord(t.p)} with the bell. A dummy hides behind the tower: look for a purple star on the stone. Then look at the bell in your hotbar.`,
  pearl: (t) => `You're in a water tank. Look up and ${useWord(t.p)} with the pearl. Then stay under water and watch the pearl in your hand.`,
};
const UNDER = 400;   // ticks: without the pearl you start to drown after 15 seconds
const left = (t) => Math.floor(chargesOf(t.p, TRINKETS, ITEM[t.d.step]) + 1e-6);
const yes = (v) => (v === undefined ? "?" : +v);

const trinkets = {
  id: "trinkets", name: "Trinkets", where: "both", minutes: 3, steps: ["bell", "pearl"],
  intro: "Two of the new trinkets: a bell that shows mobs through walls, and a pearl for under water.",
  start(t) {
    t.be("fighter");
    const put = (id, c, x0, x1, y0, y1, z0, z1, when) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) if (!when || when(x, y, z)) t.put(id, { x: c.x + x, y: c.y + y, z: c.z + z }); };
    const tower = t.base = t.spot(9, 0, true), tank = t.tank = t.spot(-7, 0, true), wall = (x, y, z) => y === 0 || Math.max(Math.abs(x), Math.abs(z)) === 2;
    put("minecraft:stone_bricks", tower, -1, 1, 0, HIGH - 1, -1, 1);
    t.every(1, () => look(t));
    put("minecraft:glass", tank, -2, 2, 0, 3, -2, 2, wall);
    put("minecraft:water", tank, -1, 1, 1, 3, -1, 1);
    t.spawn(DUMMY, t.spot(13, 0, true));
    return go(t, "bell");
  },
  lines(t) { return [`Step ${t.test.steps.indexOf(t.d.step) + 1} of 2`, SAY[t.d.step](t), t.d.step === "pearl" && t.used ? `Under water: ${Math.min(20, Math.floor(t.d.under / 20))} of 20 seconds` : ""]; },
  buttons(t) {
    return [
      ["It doesn't work", () => { t.d[{ bell: "star", pearl: "see" }[t.d.step]] = false; next(t); }],
      ["Skip this step", () => next(t)],
    ];
  },
  result(t) {
    const d = t.d, all = [d.star, d.bar, d.see, d.back];
    return { v: all.includes(false) || d.drown ? "bad" : all.includes(undefined) || d.jump === undefined ? "part" : "ok",
      n: `star ${yes(d.star)} bar ${yes(d.bar)} | see ${yes(d.see)} drown ${d.drown ?? 0} back ${yes(d.back)} jump ${yes(d.jump)}` };
  },
  hurt(t, ev) { if (ev.hurtEntity?.id === t.p.id && ev.damageSource.cause === "drowning" && t.used) t.d.drown = (t.d.drown ?? 0) + 1; },
};
export default trinkets;

function go(t, step) {
  t.d.step = step; t.used = undefined;
  if (step === "pearl") { t.d.under = 0; t.p.removeEffect("conduit_power"); t.p.teleport({ ...t.tank, y: t.tank.y + 1 }); }
  t.hold(ITEM[step]);
  t.had = left(t);
  t.say(SAY[step](t));
}
function next(t) {
  t.question = undefined;
  const { steps } = t.test, step = steps[steps.indexOf(t.d.step) + 1];
  if (!step) return t.done();
  t.sound("random.levelup");
  go(t, step);
}
/** Every tick: a charge that went means the trinket did something. */
function look(t) {
  const { d } = t, now = left(t), went = now < t.had, came = now > t.had;
  t.had = now;
  if (d.step === "bell" && went && !t.used) {
    t.used = t.now();
    t.later(170, () => t.d.step === "bell" && t.ask("The bell marked the dummy for 8 seconds. Did you see a purple star on the stone tower?", "Yes", "No", (a) => {
      d.star = a;
      t.ask("The bell has used one of its two charges. Is there a small bar under it in your hotbar, about half full?", "Yes", "No", (b) => { d.bar = b; next(t); });
    }));
  }
  if (d.step === "pearl") under(t, went, came);
}
/** The Tide Pearl: 20 seconds with his head under water, and a charge that comes back while he holds it. */
function under(t, went, came) {
  const { d, p } = t;
  if (went && !t.used) { t.used = t.now(); t.later(2, () => soon(t)); }
  if (!t.used) return;
  if (/water$/.test(p.dimension.getBlock(p.getHeadLocation())?.typeId ?? "")) d.under++;
  if (came && !d.back) { d.back = true; t.later(20, () => t.ask("A charge just came back. Did the pearl jump in your hand when its bar filled up?", "Yes, it jumped", "No", (a) => { d.jump = a; })); }
  if (!d.back && t.now() - t.used > 1200) { d.back = false; t.bad("The charge didn't come back"); }
  if (d.under < UNDER || d.back === undefined || (d.back && d.jump === undefined) || t.asked) return;
  t.asked = true;
  t.ask("Could you breathe and see clearly under water?", "Yes, both", "No", (a) => { d.see = a; next(t); });
}
/** Runebound's own clock brings the charge back; this only sets it ahead, so 40 seconds in water become about 10. */
function soon(t) {
  const bag = bagOf(t.p), KEY = "mcrpg:charge";
  for (let i = 0; i < bag.size; i++) {
    const it = bag.getItem(i), was = it?.typeId === PEARL && it.getDynamicProperty(KEY);
    if (!was) continue;
    const { c, t: at } = JSON.parse(String(was));
    it.setDynamicProperty(KEY, JSON.stringify({ c, t: at - (TRINKETS[PEARL].refill * 4 - 40) * 1000 }));
    bag.setItem(i, it);
  }
}
