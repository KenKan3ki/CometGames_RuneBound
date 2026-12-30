// 3. Hold on a melee weapon of ours: Runebound's Iron Sabre. 4. The Iron Hammer's fall bonus. (Up to 1.0.5 both were stand-ins of the test pack.)
import { HAMMER_FALL } from "../engine/config.js";
import { DUMMY, inputOf, useWord } from "./kit.js";

const SWORD = "mcrpg:iron_sabre", HAMMER = "mcrpg:iron_hammer";
const HOLD = { hold: [3, "Aim at the sky, not at the dummy."], tap: [3], hit: [3], mix: [2] };
const SAYS = {
  hold: (t) => `Hold the button for a second (${useWord(t.p)}), then let go. 3 times. Look at the sky for this.`,
  tap: () => "Now 3 quick presses of the same button. Look at the sky.",
  hit: () => "Now hit the dummy 3 times, the way you'd hit any mob.",
  mix: () => "Last: hit the dummy, then hold the button right after. 2 times.",
};
const STEPS = Object.keys(SAYS);

export const hold = {
  id: "hold", name: "Hold on a sabre", where: "both", minutes: 2,
  intro: "Can the sabre be held and still hit normally? You get an Iron Sabre, and a dummy stands in front of you.",
  start(t) {
    t.be("fighter");
    Object.assign(t.d, { step: 0, n: { hold: 0, tap: 0, hit: 0, mix: 0 }, starts: 0, ends: 0, stops: 0, dmg: 0, lens: [], by: inputOf(t.p) });
    t.hold(SWORD);
    t.spawn(DUMMY, t.spot(3));
    t.say(SAYS.hold(t));
  },
  lines(t) { const k = STEPS[t.d.step]; return k ? [`Step ${t.d.step + 1} of 4, ${t.d.n[k]} of ${HOLD[k][0]}`, SAYS[k](t)] : []; },
  buttons(t) { return [["This one doesn't work", () => { (t.d.no ??= []).push(STEPS[t.d.step]); step(t); }]]; },
  result(t) {
    const d = t.d, all = STEPS.every((k) => d.n[k] >= HOLD[k][0]);
    return { v: all ? "ok" : d.no?.length ? "bad" : "part", n: `hold ${d.n.hold} tap ${d.n.tap} hit ${d.n.hit} dmg ${d.dmg} mix ${d.n.mix} start/release/stop ${d.starts}/${d.ends}/${d.stops} ticks ${d.lens.join(",") || "-"}${d.no ? ` no: ${d.no.join(",")}` : ""} ${d.by}` };
  },
  startUse(t, ev) { if (ev.itemStack?.typeId !== SWORD) return; t.d.starts++; t.from = t.now(); t.d.by = inputOf(t.p); },
  releaseUse(t) { t.d.ends++; let_go(t); },
  stopUse(t) { t.d.stops++; let_go(t); },
  hit(t, ev) { if (ev.hitEntity?.typeId !== DUMMY) return; t.hitAt = t.now(); if (STEPS[t.d.step] === "hit") count(t, "hit"); },
  hurt(t, ev) { if (ev.hurtEntity?.typeId === DUMMY && ev.damageSource.damagingEntity?.id === t.p.id) t.d.dmg++; },
};
function let_go(t) {
  if (t.from === undefined) return;   // release and stop both come for one press
  const n = t.now() - t.from, k = STEPS[t.d.step], after = t.from - (t.hitAt ?? -99);
  t.from = undefined;
  t.d.lens = [...t.d.lens, n].slice(-8);
  if (k === "hold") { if (n >= 12) count(t, "hold"); else t.bad("Hold it a little longer"); }
  else if (k === "tap") { if (n < 12) count(t, "tap"); else t.bad("Shorter: a quick press"); }
  else if (k === "mix") { if (n >= 12 && after <= 40) count(t, "mix"); else t.bad(n < 12 ? "Hold it a little longer" : "Hit the dummy first, then hold right away"); }
}
function count(t, k) { t.d.n[k]++; t.good(`${t.d.n[k]} of ${HOLD[k][0]}`); if (t.d.n[k] >= HOLD[k][0]) step(t); }
function step(t) { t.d.step++; const k = STEPS[t.d.step]; if (k) t.say(SAYS[k](t)); else t.done(); }

// The game tells scripts how far a player fell only when they land, so this follows their height itself. What the dummy really lost is Runebound's own answer.
const bonus = (fell) => (fell < HAMMER_FALL.from ? 0 : Math.min(HAMMER_FALL.most, Math.round((fell - 1) * HAMMER_FALL.perBlock)));
const mean = (l) => l.reduce((a, b) => a + b, 0) / (l.length || 1);
const AIR = 5, GROUND = 3;
export const hammer = {
  id: "hammer", name: "Hammer from above", where: "one", minutes: 2,
  intro: "Does the hammer hit harder the farther you fall, with a cap? In this test, using the Iron Hammer throws you up in the air.",
  start(t) {
    t.be("vanguard");
    Object.assign(t.d, { ground: [], air: [], dmg: [], onLand: 0 });
    t.hold(HAMMER);
    t.dummy = t.spawn(DUMMY, t.spot(2));
    t.every(1, () => follow(t));
    t.every(10, () => { try { t.p.getComponent("minecraft:health").resetToMaxValue(); } catch { /* dead */ } });
    t.say("First hit the dummy 3 times from the ground.");
  },
  lines(t) { return t.d.ground.length < GROUND ? [`From the ground: ${t.d.ground.length} of ${GROUND}`, "Hit the dummy, without jumping."] : [`While falling: ${t.d.air.length} of ${AIR}`, up(t)]; },
  buttons() { return []; },
  result(t) {
    const d = t.d, f = (l) => l.map((x) => x.toFixed(1)).join(",") || "-", far = d.air.filter((x) => x >= 2).length, harder = mean(d.dmg.slice(GROUND)) > mean(d.dmg.slice(0, GROUND));
    return { v: d.ground.length < GROUND || d.air.length < AIR ? "part" : far >= AIR - 1 && d.ground.every((x) => x < 1.5) && harder ? "ok" : "bad", n: `ground ${f(d.ground)} falling ${f(d.air)} damage ${d.dmg.join(",") || "-"} top ${(d.top ?? 0).toFixed(1)} landed-first ${d.onLand}` };
  },
  use(t, ev) { jump(t, ev); },
  startUse(t, ev) { jump(t, ev); },   // a weapon that can be held may send only this one
  hit(t, ev) {
    if (ev.hitEntity?.typeId !== DUMMY) return;
    const now = t.p.location.y, flying = !t.p.isOnGround;
    let fell = flying ? (t.peak ?? now) - now : 0;
    if (!flying && t.landed && t.now() - t.landed.at <= 3) { fell = t.landed.fell; t.d.onLand++; }   // the hit reached the server just after the landing
    if (t.busy) return;   // the last hit is still being counted
    if (t.d.ground.length < GROUND) {
      lost(t);
      t.d.ground.push(fell); t.good(`Fell ${fell.toFixed(1)} blocks: +${bonus(fell)} damage, ${t.d.ground.length} of ${GROUND}`);
      if (t.d.ground.length === GROUND) t.say(up(t));
      return;
    }
    if (fell < 0.3) return t.bad("That one was from the ground. Use the hammer to go up first");
    lost(t);
    t.d.air.push(fell);
    t.good(`Fell ${fell.toFixed(1)} blocks: +${bonus(fell)} damage, ${t.d.air.length} of ${AIR}`);
    if (t.d.air.length >= AIR) t.later(8, () => t.done());
    return undefined;
  },
};
function jump(t, ev) {
  if (ev.itemStack?.typeId !== HAMMER || !t.p.isOnGround || t.now() - (t.up ?? -99) < 5) return;
  t.up = t.now();
  t.p.applyKnockback({ x: 0, z: 0 }, 1.1);
}
/** What this hit really took from the dummy, a moment later: the hammer's own damage and Runebound's extra. */
function lost(t) {
  t.busy = true;
  t.later(4, () => {
    t.busy = false;
    const hp = t.dummy.getComponent("minecraft:health");
    t.d.dmg.push(Math.round(t.full - hp.currentValue));
    hp.resetToMaxValue();
  });
}
const up = (t) => `Look at the sky and ${useWord(t.p)} to fly up. Then look down and hit the dummy while you fall. 5 times.`;
function follow(t) {
  if (t.dummy.isValid) t.full = Math.max(t.full ?? 0, t.dummy.getComponent("minecraft:health").currentValue);   // it grows with his level, like every mob
  const { p } = t, y = p.location.y;
  if (p.isOnGround) { if (t.peak !== undefined) { t.landed = { at: t.now(), fell: t.peak - y }; t.d.top = Math.max(t.d.top ?? 0, t.landed.fell); t.peak = undefined; } }
  else t.peak = Math.max(t.peak ?? y, y);
}
