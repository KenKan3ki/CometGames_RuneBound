// 5. The Sky Manta. 6. The four modes. 7. Every summon that fights: does it hit, does it land unhurt; then the Ranger's hawk (0.52.0). Runebound's own code calls them.
import { HAWK, isTamed } from "../engine/hawk.js";
import { MAX_STAGE, healthAt } from "../engine/helper_growth.js";
import { HELPERS } from "../engine/helper_stats.js";
import { ORDERS, orderOf, setOrder } from "../engine/orders.js";
import { MINIONS, dismissAll, isMinion, minionsOf, ownerOf, summon } from "../engine/summons.js";
import { DUMMY, TAG, inputOf, useWord } from "./kit.js";

const STAFF = "mcrpg:summoning_staff", MANTA = "mcrpg:sky_manta";
const alive = (e) => { try { return e?.isValid && e.getComponent("minecraft:health").currentValue > 0; } catch { return false; } };
const mantaOf = (t) => minionsOf(t.p).find((m) => m.type === MANTA)?.entity;
const rides = (t, e) => { try { return !!e.getComponent("minecraft:rideable")?.getRiders().some((r) => r.id === t.p.id); } catch { return false; } };

const MANTA_SAYS = {
  call: (t) => `Call the Sky Manta with the staff: look in front of you and ${useWord(t.p)}.`,
  ride: () => "Tap or use the manta to get on.",
  fly: () => "Look where you want to fly, and hold jump to go up. Stay high up: after 40 seconds the test sends it away under you.",
  fall: () => "Now you should float down.",
  again: (t) => `Call it once more with the staff (${useWord(t.p)}).`,
  away: () => "Pick an empty place in your hotbar, crouch, and tap or use the manta. That should send it away.",
};
export const manta = {
  id: "manta", name: "Sky Manta", where: "both", minutes: 3,
  intro: "Does it appear, can you steer it, and does it set you down softly? Do this one in the open.",
  start(t) {
    t.be("summoner");
    Object.assign(t.d, { casts: 0, up: 0, far: 0, secs: 0, fallHurt: 0, by: inputOf(t.p) });
    t.hold(t.weapon(STAFF, { use: ["summon_manta"] }));
    t.every(5, () => watchManta(t));
    go(t, "call");
  },
  lines(t) { return [MANTA_SAYS[t.d.step]?.(t) ?? "", t.d.step === "fly" ? `Highest: ${t.d.up.toFixed(0)} blocks up. Time on it: ${t.d.secs.toFixed(0)} s` : ""]; },
  buttons(t) { return [[{ call: "Nothing appears", ride: "I can't get on", fly: "It doesn't fly", fall: "Go on", again: "Nothing appears", away: "It won't leave" }[t.d.step] ?? "Go on", () => { t.d.stuck = t.d.step; if (t.d.step === "fall") go(t, "again"); else steer(t); }]]; },
  result(t) {
    const d = t.d;
    return { v: d.stuck && d.stuck !== "fall" ? "bad" : !d.away || d.steer === undefined ? "part" : d.steer && !d.fallHurt && d.up > 3 ? "ok" : "bad",
      n: `${d.came ? "came" : "never came"} casts ${d.casts} up ${d.up.toFixed(0)} far ${d.far.toFixed(0)} on ${d.secs.toFixed(0)}s off at ${(d.offAt ?? 0).toFixed(0)} drop ${(d.drop ?? 0).toFixed(2)}/tick hurt ${d.fallHurt} away ${d.away ? 1 : 0} steer ${d.steer === undefined ? "?" : d.steer ? 1 : 0}${d.stuck ? ` stuck: ${d.stuck}` : ""} ${d.by}` };
  },
  use(t, ev) { if (ev.itemStack?.typeId === STAFF && ["call", "again"].includes(t.d.step)) { t.d.casts++; t.later(60, () => { if (["call", "again"].includes(t.d.step) && !mantaOf(t)) t.bad("No manta came. Try once more, then press the button in the book"); }); } },
  hurt(t, ev) { if (ev.hurtEntity.id === t.p.id && ev.damageSource.cause === "fall") t.d.fallHurt++; },
};
function go(t, step) { t.d.step = step; t.at = t.now(); t.say(MANTA_SAYS[step](t)); }
function steer(t) { t.ask("Did the manta fly where you looked, and did jump take it up?", "Yes", "No", (y) => { t.d.steer = y; t.done(); }); }
function watchManta(t) {
  const { d, p } = t, e = mantaOf(t);
  if (d.step === "call" && e) { d.came = true; t.good("It's here"); go(t, "ride"); }
  else if (d.step === "ride") { if (!e) go(t, "call"); else if (rides(t, e)) { t.from = { ...p.location }; t.good("You're on"); go(t, "fly"); } }
  else if (d.step === "fly") {
    if (e && rides(t, e)) { d.up = Math.max(d.up, p.location.y - t.from.y); d.far = Math.max(d.far, Math.hypot(p.location.x - t.from.x, p.location.z - t.from.z)); d.secs += 0.25; t.last = p.location.y; if (d.secs >= 40) dismissAll(p); return; }   // 0.70.0: it stays until it's sent away
    d.offAt = (t.last ?? p.location.y) - t.from.y;
    go(t, "fall");
  } else if (d.step === "fall") {
    if (!p.isOnGround && !p.isInWater) { d.drop = Math.max(d.drop ?? 0, -p.getVelocity().y); return; }
    if (t.now() - t.at > 20) { dismissAll(p); go(t, "again"); }
  } else if (d.step === "again" && e) go(t, "away");
  else if (d.step === "away" && !e) { d.away = true; t.good("It's gone"); steer(t); }
}

// ---------------------------------------------------------------- the modes
const PAIR = ["mcrpg:spirit_wolf", "mcrpg:storm_raven"], CALM = 50, WATCH = 120;   // ticks to finish what they were doing, then ticks to watch
const pressOne = "Crouch, and tap or use one of your summons with the staff in your hand.";
const MODE_SAYS = {
  sight: () => "Wait. Your two summons should attack the two dummies by themselves.",
  toHit: () => `${pressOne} The mode changes to "Attack what I hit".`,
  calm1: () => "Wait: they should leave the dummies alone now.",
  hit: () => "Now hit one of the two dummies once, then step back.",
  toStand: () => `${pressOne} Do it twice, until it says "Standby".`,
  calm2: () => "Wait: they should stand still and do nothing.",
};
export const modes = {
  id: "modes", name: "Summon modes", where: "one", minutes: 2,
  intro: "Do your summons stop at once when you change their mode? Two of them come, with two dummies to fight.",
  start(t) {
    t.be("summoner");
    Object.assign(t.d, { sight: 0, late1: 0, hit: 0, wrong: 0, late2: 0, last1: 0, last2: 0, moved: 0 });
    dismissAll(t.p);
    setOrder(t.p, "sight", []);
    t.hold(t.weapon(STAFF));
    t.mine = [-3, 3].map((side) => t.spawn(DUMMY, t.spot(7, side)).id);
    PAIR.forEach((type, i) => summon(t.p, type, t.spot(2, i ? 2 : -2)));
    t.every(5, () => watchModes(t));
    goMode(t, "sight");
  },
  lines(t) { return [MODE_SAYS[t.d.step]?.() ?? "", `Mode now: ${ORDERS[orderOf(t.p)].name}`]; },
  buttons(t) { return [["Skip this step", () => nextMode(t)]]; },
  result(t) {
    const d = t.d, bad = d.late1 || d.late2 || d.wrong || d.moved > 1.5;
    return { v: d.step !== "end" ? "part" : bad || !d.sight || !d.hit ? "bad" : "ok", n: `sight ${d.sight} after-switch ${d.late1} (last ${d.last1}t) what-I-hit ${d.hit} other ${d.wrong} standby ${d.late2} (last ${d.last2}t) moved ${d.moved.toFixed(1)}${d.why ? ` ${d.why}` : ""}` };
  },
  hurt(t, ev) {
    const { d } = t, by = ev.damageSource.damagingEntity, since = t.now() - t.at;
    if (!t.mine?.includes(ev.hurtEntity.id)) return;
    if (by?.id === t.p.id) { if (d.step === "hit" && !t.chosen) { t.chosen = ev.hurtEntity.id; t.at = t.now(); t.good("Now they may attack that one"); } return; }
    if (!isMinion(by) || ownerOf(by)?.id !== t.p.id) return;
    if (d.step === "sight") d.sight++;
    else if (d.step === "calm1") { d.last1 = since; if (since > CALM) d.late1++; }
    else if (d.step === "calm2") { d.last2 = since; if (since > CALM) d.late2++; }
    else if (d.step === "hit") { if (ev.hurtEntity.id === t.chosen) d.hit++; else d.wrong++; }
  },
};
const MODE_ORDER = Object.keys(MODE_SAYS);
function goMode(t, step) { t.d.step = step; t.at = t.now(); t.stood = undefined; t.say(MODE_SAYS[step]()); }
function nextMode(t) {
  const next = MODE_ORDER[MODE_ORDER.indexOf(t.d.step) + 1];
  if (!next) { t.d.step = "end"; return t.done(); }
  t.sound("random.levelup");
  return goMode(t, next);
}
function watchModes(t) {
  const { d, p } = t, since = t.now() - t.at, order = orderOf(p);
  if (!minionsOf(p).length) { d.why = "summons gone"; return t.done(); }
  if (d.step === "sight" && (d.sight >= 4 || since > 500)) nextMode(t);
  else if (d.step === "toHit" && order === "hit") nextMode(t);
  else if (d.step === "toStand" && order === "standby") nextMode(t);
  else if (d.step === "hit" && t.chosen && (d.hit >= 3 || since > 240)) nextMode(t);
  else if (d.step === "calm2" && since > CALM) {
    const now = minionsOf(p).map((m) => ({ ...m.entity.location }));
    t.stood ??= now;
    d.moved = Math.max(d.moved, ...now.map((l, i) => (t.stood[i] ? Math.hypot(l.x - t.stood[i].x, l.z - t.stood[i].z) : 0)));
    if (since > CALM + WATCH) nextMode(t);
  } else if (d.step === "calm1" && since > CALM + WATCH) nextMode(t);
}

// ---------------------------------------------------------------- every summon that fights
const FIGHT = Object.keys(HELPERS).filter((id) => MINIONS[id] && id !== MANTA);
const short = (name) => name.split(" ").pop().toLowerCase();
const UP = 60, FALL = 70, FIGHT_TICKS = 150;
export const watch = {
  id: "watch", name: "All summons", where: "one", minutes: 5,
  intro: `The ${FIGHT.length} summons that fight come one by one. Each is dropped from the air, then gets two husks to fight. You only watch. Then the Ranger's hawk fights one, and you leave the world and come back.`,
  resume: (d) => d.step === "rejoin",
  start(t) {
    t.be("summoner");
    Object.assign(t.d, { at: -1, hits: {}, fell: [], none: [] });
    setOrder(t.p, "sight", []);
    t.hold(t.weapon(STAFF));
    t.every(40, () => { try { t.p.addEffect("resistance", 100, { amplifier: 4, showParticles: false }); } catch { /* dead */ } });
    nextFighter(t);
  },
  back(t) {   // is the hawk still as strong after closing the world? It can take a moment to load
    t.given = new Map([[STAFF, 1], [BOW, 1]]);
    const end = t.now() + 200;
    t.every(10, () => {
      const e = hawkOf(t);
      if (!e && t.now() < end) return;
      if (t.seen === undefined && e) { t.seen = t.now(); return; }
      if (e && t.now() - t.seen < 60) return;   // Runebound looks every second
      t.d.hawk.back = e ? hearts(e).max : 0;
      if (t.d.hawk.back >= t.d.hawk.grown) t.good("Your hawk is as strong as before"); else t.bad(e ? "Your hawk got weaker" : "Your hawk is gone");
      t.done();
    });
  },
  lines(t) { if (HAWK_SAYS[t.d.step]) return [HAWK_SAYS[t.d.step]]; const id = FIGHT[t.d.at]; return id ? [`${t.d.at + 1} of ${FIGHT.length}: ${MINIONS[id].name}`, "Watch if its attacks hit, and if it flashes red when it lands."] : []; },
  buttons(t) { return t.d.step === "rejoin" ? [["Skip this step", () => t.done()]] : t.d.step === "hawk" ? [["Skip this step", () => looks(t)]] : [["Next summon", () => nextFighter(t)]]; },
  result(t) {
    const d = t.d, zero = Object.keys(d.hits).filter((k) => !d.hits[k]), wrong = d.wrong ?? [], h = d.hawk ?? {};
    const weak = h.grown < FULL || h.won === false || h.back < h.grown;
    return { v: zero.length || d.fell.length || d.none.length || wrong.length || weak ? "bad" : d.at < FIGHT.length || h.won === undefined || h.back === undefined ? "part" : "ok",
      n: `hits ${Object.entries(d.hits).map(([k, n]) => `${short(k)} ${n}`).join(" ") || "-"}${d.fell.length ? `; fall hurt ${d.fell.join(", ")}` : ""}${d.none.length ? `; didn't come ${d.none.join(", ")}` : ""}${wrong.length ? `; looked wrong ${wrong.join(", ")}` : ""}; hawk ${h.first ?? "?"}>${h.grown ?? "?"} of ${FULL} ${h.won === undefined ? "no fight" : h.won ? `won with ${h.left}` : "didn't win"}, after rejoin ${h.back ?? "?"}` };
  },
  hurt(t, ev) {
    const id = FIGHT[t.d.at], by = ev.damageSource.damagingEntity;
    if (!id) { if (t.d.step === "hawk" && ev.hurtEntity.id === t.foe?.id && by?.typeId === HAWK) t.bites = (t.bites ?? 0) + 1; return; }
    const name = MINIONS[id].name;
    if (ev.hurtEntity.typeId === id && ownerOf(ev.hurtEntity)?.id === t.p.id && ev.damageSource.cause === "fall" && !t.d.fell.includes(name)) t.d.fell.push(name);
    if (by?.typeId === id && ownerOf(by)?.id === t.p.id && ev.hurtEntity.hasTag(TAG)) t.d.hits[name]++;
  },
};
/** The short second try: only whether each one hits. The hawk's strength was right in 1.0.8; how it flies is in fly.js. */
export const strikes = { ...watch, id: "strikes", name: "Summons that hit", minutes: 3, resume: undefined,
  intro: `The ${FIGHT.length} summons that fight come one by one again, each with two husks. You only watch: do they reach the husks, do their shots hit, and do they look right?`,
  result(t) { const r = watch.result(t), { d } = t, missed = Object.values(d.hits).includes(0); return { v: missed || d.fell.length || d.none.length || d.wrong?.length ? "bad" : d.wrong ? "ok" : "part", n: r.n.split("; hawk ")[0] }; } };
function husks(t) { return t.p.dimension.getEntities({ tags: [TAG], type: "minecraft:husk", location: t.p.location, maxDistance: 64 }); }
function nextFighter(t) {
  const { d, p } = t, k = ++d.at, id = FIGHT[k];
  t.turn = (t.turn ?? 0) + 1;
  const turn = t.turn, then = (ticks, fn) => t.later(ticks, () => { if (t.turn === turn) fn(); });   // "Next summon" was pressed: forget the old one's timers
  dismissAll(p);
  for (const e of husks(t)) e.remove();
  if (!id) { if (t.test !== strikes) return hawk(t); d.step = "hawk"; return looks(t); }
  const name = MINIONS[id].name, e = summon(p, id, t.spot(4));
  if (!e) { d.none.push(name); return then(10, () => nextFighter(t)); }
  d.hits[name] = 0;
  t.good(`${k + 1} of ${FIGHT.length}: ${name}`);
  const calm = t.test === strikes ? 0 : UP + FALL;   // landing was right in 1.0.8
  if (calm) then(UP, () => { if (alive(e)) e.teleport({ x: e.location.x, y: e.location.y + 9, z: e.location.z }); });
  then(calm || 30, () => { for (const side of [-1, 1]) t.spawn("minecraft:husk", t.spot(7, side * 1.5)); });
  then((calm || 80) + FIGHT_TICKS, () => nextFighter(t));
  return undefined;
}

// The Ranger's hawk at the highest level. It's tamed without Runebound's own start, so the game sees a hawk from before 0.52.0: Runebound has to grow it.
const BOW = "minecraft:bow", FULL = (({ own, boost }) => own + boost)(healthAt(HAWK, MAX_STAGE));
const HAWK_SAYS = {
  hawk: "This is your hawk. Hit the husk once, then stay out of the fight and let the hawk finish it.",
  rejoin: "Last part: leave the world, then come back in. The book does the rest.",
};
const hawkOf = (t) => t.p.dimension.getEntities({ tags: [TAG], type: HAWK, location: t.p.location, maxDistance: 64 })[0];
const hearts = (e) => { try { const h = e.getComponent("minecraft:health"); return { max: h.effectiveMax, now: h.currentValue }; } catch { return { max: 0, now: 0 }; } };
export function tameHawk(t, at, then) {
  const e = t.spawn(HAWK, at);
  try { e.getComponent("minecraft:tameable")?.tame(t.p); } catch (x) { console.warn(`[test] tame: ${x}`); }
  t.later(3, () => {
    if (!isTamed(e)) e.triggerEvent("mcrpg:hawk_tamed");
    e.setDynamicProperty("mcrpg:owner", t.p.id);
    then?.();
  });
  return e;
}
function hawk(t) {
  const { d } = t, /** @type {any} */ h = d.hawk = {};
  d.step = "hawk";
  t.be("ranger");
  t.hold(BOW);
  const e = tameHawk(t, t.spot(3), () => t.later(2, () => { h.first = hearts(e).max; }));
  t.later(60, () => {
    if (d.step !== "hawk") return;
    h.grown = hearts(e).max;
    t.foe = t.spawn("minecraft:husk", t.spot(6));
    t.say(HAWK_SAYS.hawk);
    const start = t.now();
    t.every(5, () => {
      if (d.step !== "hawk" || h.won !== undefined) return;
      const mine = alive(e), foe = alive(t.foe);
      if (mine && foe && t.now() - start < 1200) return;
      h.won = mine && !foe && t.bites > 0;
      h.left = Math.round(hearts(e).now);
      if (h.won) t.good("Your hawk won"); else t.bad("Your hawk didn't win");
      t.later(30, () => looks(t));
    });
  });
}
function looks(t) {
  if (t.d.step !== "hawk") return;
  t.d.step = "looks";
  t.pick("Did any of them look wrong? For example it kept missing, or flashed red when it landed.", [...FIGHT.map((x) => MINIONS[x].name), ...(t.test === strikes ? [] : ["Ranger's hawk"])], (list) => {
    t.d.wrong = list;
    if (t.test === strikes || !alive(hawkOf(t))) return t.done();
    t.d.step = "rejoin";
    t.save();
    return t.say(HAWK_SAYS.rejoin);
  });
}
