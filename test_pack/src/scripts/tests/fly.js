// The new flying of the summons and the hawk (0.66.0): scripts push them. One result for each thing ../docs/notes/0.66.0.md, part 1, isn't sure of:
//   sits    does the hawk's sit event fire?           come    does a push move a mob with no movement of its own? the manta still has some: do they fight?
//   wings   does the picture follow a pushed mob?     land, off    gravity comes back to land, and goes to take off
import { HAWK } from "../engine/hawk.js";
import { orderOf, setOrder } from "../engine/orders.js";
import { MINIONS, dismissAll, summon } from "../engine/summons.js";
import { dist, useWord } from "./kit.js";
import { tameHawk } from "./summons.js";

const FLYERS = ["mcrpg:storm_raven", "mcrpg:wisp", "mcrpg:frost_sprite", "mcrpg:spirit_dragon", "mcrpg:sky_manta"];
const AWAY = 12, WAIT = 65, FLY_TICKS = 120, BOW = "minecraft:bow", FAR = 10;   // WAIT: nothing is pushed in a summon's first 3 seconds
const yes = (v) => (v === undefined ? "?" : typeof v === "boolean" ? +v : v), last = (id) => MINIONS[id].name.split(" ").pop().toLowerCase();
const SAY = {
  come: () => `Stand still and watch. ${FLYERS.length} flying summons come one by one, 12 blocks away. Each should fly to you smoothly, without jumps.`,
  land: () => "This is your hawk. Keep standing still: it should come down beside you.",
  off: () => "Now walk 10 blocks away. It should take off and follow you.",
  sit: (t) => `Pick an empty place in your hotbar, go to your hawk and ${useWord(t.p)} on it. It should sit down.`,
  stay: () => "Walk 10 blocks away again. This time it should stay where it sits.",
  dive: (t) => `Go back and ${useWord(t.p)} on it again, so it gets up. Then hit the husk once with the bow in your hand, and watch how the hawk dives at it.`,
};
const ORDER = Object.keys(SAY);
export default {
  id: "fly", name: "Flying summons", where: "one", minutes: 3,
  intro: "Your flying summons and the hawk fly in a new way now. Do they come to you, land, sit and dive?",
  start(t) {
    t.be("summoner");
    t.was = orderOf(t.p); setOrder(t.p, "sight", []);
    t.d.come = {}; t.at = -1;
    t.every(1, () => watch(t));
    go(t, "come"); next(t);
  },
  finish(t) { setOrder(t.p, t.was ?? "sight", []); },
  lines(t) { return [`Step ${ORDER.indexOf(t.d.step) + 1} of ${ORDER.length}`, SAY[t.d.step](t)]; },
  buttons(t) {
    const { d } = t, no = (text, v) => [text, () => { d[d.step] = v; onward(t); }];
    if (d.step === "sit") return [no("It sits, but this page stays", "unseen"), no("It doesn't sit", false)];
    if (d.step === "come") return [["Next one", () => next(t)]];
    return d.step === "dive" ? [["I've seen enough", () => wings(t)]] : [no("It doesn't", false)];
  },
  result(t) {
    const d = t.d, near = Object.values(d.come).map(([, to]) => to < 6), all = [...near, near.length === FLYERS.length || undefined, d.land, d.off, d.sit, d.stay, d.wings, d.bites === undefined ? undefined : d.bites > 0];
    return { v: all.includes(false) || d.sit === "unseen" ? "bad" : all.includes(undefined) ? "part" : "ok",
      n: `${Object.entries(d.come).map(([k, [from, to, jerk]]) => `${k} ${from}>${to} j${jerk}`).join(", ") || "-"} | land ${yes(d.land)}${d.landSecs ? ` ${d.landSecs}s` : ""} off ${yes(d.off)} sits ${yes(d.sit)} stay ${yes(d.stay)} | dive hits ${d.bites ?? "?"} wings ${yes(d.wings)}` };
  },
  hurt(t, ev) { if (ev.hurtEntity.id === t.foe?.id && ev.damageSource.damagingEntity?.typeId === HAWK) t.d.bites = (t.d.bites ?? 0) + 1; },
  died(t, ev) { if (t.d.step === "dive" && ev.deadEntity.id === t.foe?.id) { t.d.bites ??= 0; t.later(20, () => wings(t)); } },
};
function go(t, step) {
  const { d } = t;
  d.step = step; t.since = t.now(); t.still = 0; t.asked = false;
  if (step === "land") { dismissAll(t.p); t.be("ranger"); t.hawk = tameHawk(t, { ...t.spot(3), y: t.p.location.y + 4 }); }
  if (step === "stay") t.sat = { ...t.hawk.location };
  if (step === "dive") { t.hold(BOW); t.foe = t.spawn("minecraft:husk", t.spot(6)); }
  t.say(SAY[step](t));
}
function onward(t) {
  const step = ORDER[ORDER.indexOf(t.d.step) + 1];
  if (!step) return t.done();
  if (step !== "land" && !t.hawk?.isValid) { t.bad("Your hawk is gone"); return t.done(); }
  t.sound("random.levelup");
  return go(t, step === "stay" && t.d.sit === false ? "dive" : step);
}
/** The next flyer, on its own. */
function next(t) {
  const id = FLYERS[++t.at], turn = t.at, { d } = t;
  dismissAll(t.p); t.flyer = undefined;
  if (!id) return onward(t);
  const e = summon(t.p, id, t.spot(AWAY));
  if (!e) { d.come[last(id)] = ["none", 99, "?"]; return t.later(10, () => t.at === turn && next(t)); }
  t.good(MINIONS[id].name);
  const mine = (fn) => () => { if (d.step === "come" && t.at === turn) fn(); };
  t.later(WAIT, mine(() => { t.flyer = { e, from: dist(e.location, t.p.location), jerk: 0, n: 0 }; }));
  t.later(WAIT + FLY_TICKS, mine(() => {
    const f = t.flyer;
    d.come[last(id)] = [f.from.toFixed(0), e.isValid ? +dist(e.location, t.p.location).toFixed(1) : 99, (f.jerk / Math.max(1, f.n)).toFixed(2)];   // jerk: how much its speed changes in a tick, on average
    next(t);
  }));
  return undefined;
}
function watch(t) {
  const { d, p, hawk: e, flyer: f } = t, since = t.now() - t.since;
  if (d.step === "come") {
    if (!f?.e.isValid) return;
    const v = f.e.getVelocity();
    if (f.v) { f.jerk += dist(v, f.v); f.n++; }
    f.v = { ...v };
    return;
  }
  if (!e?.isValid) { if (since > 40 && !t.asked) { t.asked = true; onward(t); } return; }
  const away = Math.hypot(e.location.x - p.location.x, e.location.z - p.location.z), mark = (v) => { d[d.step] = v; if (v) t.good("That works"); else t.bad("It didn't"); onward(t); };
  if (d.step === "land") {
    t.still = e.isOnGround ? t.still + 1 : 0;
    if (t.still > 20) { d.landSecs = Math.round(since / 20); mark(true); } else if (since > 500) mark(false);
  } else if (d.step === "off") {
    if (away > FAR + 4 || t.left) t.left ??= t.now();
    t.still = e.isOnGround ? 0 : t.still + 1;
    if (t.still > 10) mark(true); else if (t.left && t.now() - t.left > 100) mark(false);
  } else if (d.step === "sit") { if (e.getProperty("mcrpg:sits") === true) mark(true); }
  else if (d.step === "stay") {
    t.still = away > FAR ? t.still + 1 : t.still;
    if (t.still > 60) mark(dist(e.location, t.sat) < 2);
    else if (dist(e.location, t.sat) > 4) mark(false);
  }
}
function wings(t) {
  if (t.asked) return undefined;
  t.asked = true; t.d.bites ??= 0;
  return t.ask("When the hawk dived at the husk, did it fold its wings on the way down, and flap them on the way up?", "Yes", "No", (a) => { t.d.wings = a; t.done(); });
}
