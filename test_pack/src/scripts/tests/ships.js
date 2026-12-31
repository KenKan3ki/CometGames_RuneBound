// The Rune Plane and the Rune Airship (engine/ships.js, their entity files): put it down, get on, fly, land, get off in the air. A test for each, so one can be played again alone.
// How they fly is the game's own work and only shows there: the script measures speed, height, whether it goes where he looks, and what stick and jump did, so the results
// line says what failed. Builds 1 to 3 didn't fly at all or not well (docs/notes/rune-ships.md in the repo).
import { ButtonState, InputButton } from "@minecraft/server";
import { TAG, attempt, dist, inputOf, useWord } from "./kit.js";

const STEPS = ["place", "ride", "fly", "land", "off", "sink"];
const UP = 8, FAR = 40, TURN = 90, EVERY = 5;   // blocks up, blocks away, degrees turned; ticks between two looks
const DEAD = 80;        // ticks of stick or jump without any movement: that's a ship that doesn't fly
const HIGH = 6;         // blocks above the start: only then does getting off count as getting off in the air
const wordOff = (p) => (inputOf(p) === "touch" ? "press the button to get off" : "crouch");
const stickWord = (p) => (inputOf(p) === "touch" ? "push the joystick forward" : inputOf(p) === "pad" ? "push the left stick forward" : "hold W");
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const degrees = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const heading = (x, z) => Math.atan2(z, x) * 180 / Math.PI;

const SAY = {
  place: (t) => `Look at the ground a few blocks in front of you and ${useWord(t.p)} to put the ${t.test.word} down. You need open sky and a wide, flat place.`,
  ride: (t) => `Get on the ${t.test.word}: tap or use it.`,
  fly: (t) => `Hold jump to go up, look where you want to go and ${stickWord(t.p)}. Fly ${FAR} blocks away, then turn around.`,
  land: (t) => `Now look down and fly to the ground, and stay in your seat.`,
  off: (t) => `Go up again, higher than a house, and get off in the air: ${wordOff(t.p)}. You should float down.`,
  sink: () => "Look up: it should come down by itself and stand on the ground.",
};

function ship(id, word, minutes, looks) {
  const type = `mcrpg:rune_${id}`;
  return {
    id, word, type, name: `Rune ${word[0].toUpperCase()}${word.slice(1)}`, where: "one", minutes,
    intro: `Does the ${word} fly now? You put it down, get on, fly a bit, land, and get off in the air. Do this one in the open, on flat ground.`,
    start(t) {
      t.be("fighter");
      Object.assign(t.d, { top: 0, up: 0, far: 0, off: 0, n: 0, turned: 0, stick: 0, stuck: 0, jump: 0, flat: 0, thrown: 0, hurt: 0, secs: 0, by: inputOf(t.p) });
      t.hold(type); t.from = { ...t.p.location };
      t.every(EVERY, () => tick(t));
      go(t, "place");
    },
    lines(t) { const { d } = t; return [`Step ${STEPS.indexOf(d.step) + 1} of ${STEPS.length}`, SAY[d.step]?.(t) ?? "", d.step === "fly" ? `Up ${Math.floor(Math.min(UP, d.up))} of ${UP} blocks, away ${Math.floor(Math.min(FAR, d.far))} of ${FAR}, turned ${Math.floor(Math.min(TURN, d.turned))} of ${TURN} degrees` : ""]; },
    buttons(t) { return [[{ place: "I can't put it down", ride: "I can't get on", fly: "It doesn't fly", land: "It won't go down", off: "I can't get off", sink: "It stays in the air" }[t.d.step] ?? "It doesn't work", () => fail(t)]]; },
    /** He put it down (or the test did): from now on it's the test's, and goes away with it. */
    spawned(t, ev) { if (ev.entity.typeId !== type || dist(ev.entity.location, t.p.location) > 24) return; ev.entity.addTag(TAG); t.ship = ev.entity; },
    hurt(t, ev) { if (ev.hurtEntity.id === t.p.id && ev.damageSource.cause === "fall") t.d.hurt += ev.damage; },
    finish(t) { attempt("ship item", () => { for (const e of t.p.dimension.getEntities({ type: "minecraft:item", location: t.p.location, maxDistance: 32 })) if (e.getComponent("minecraft:item")?.itemStack.typeId === type) e.remove(); }); },
    result(t) {
      const { d } = t, asked = [d.smooth, d.view, d.looks], turn = d.n ? d.off / d.n : 0, wrong = [d.wrong, d.n > 4 && turn > 45 ? "steer" : "", d.thrown > 1 ? "thrown" : ""].filter(Boolean).join("+");
      return { v: wrong || asked.includes(false) || d.hurt ? "bad" : d.step !== "end" || asked.includes(undefined) ? "part" : "ok",
        n: `${wrong ? `FAILED ${wrong} | ` : ""}speed ${(d.top * 20).toFixed(1)} up ${d.up.toFixed(0)} far ${d.far.toFixed(0)} turned ${d.turned.toFixed(0)} off-look ${turn.toFixed(0)} | stick ${(d.stick / 20).toFixed(0)}s still ${(d.stuck / 20).toFixed(0)}s jump ${(d.jump / 20).toFixed(0)}s no-rise ${(d.flat / 20).toFixed(0)}s | thrown ${d.thrown} landed ${yes(d.landed)} hurt ${d.hurt} sank ${d.sank ?? "?"} | smooth ${yes(d.smooth)} view ${yes(d.view)} ${id === "plane" ? "legs" : "wings"} ${yes(d.looks)} ${d.by}` };
    },
    looks,
  };
}
const yes = (v) => (v === undefined ? "?" : +v);
export const plane = ship("plane", "plane", 3, "Did its legs look right: standing on the ground, and folded along its sides in the air?");
export const airship = ship("airship", "airship", 3, "Did its wings look right: folded up on the ground, and rowing in the air?");

function go(t, step) { t.d.step = step; t.at = t.now(); t.calm = 0; t.say(SAY[step](t)); if (step !== "place") t.sound("random.orb"); }
/** What doesn't work goes in the line, and the test goes on as far as it can. */
function fail(t, why = t.d.step) {
  const { d } = t; d.wrong = d.wrong ? `${d.wrong}+${why}` : why;
  if (d.step === "place" && !t.ship) { attempt("ship", () => { t.ship = t.spawn(t.test.type, t.spot(6)); }); if (t.ship) { t.say("I put one down for you."); return go(t, "ride"); } }
  if (d.step === "land") return go(t, "off");
  return questions(t);
}
function questions(t) {
  const { d } = t; d.last = d.step; d.step = "end"; t.sound("random.levelup");
  if (!d.up && !d.far) return t.done();   // it never moved: nothing to ask
  const q = [["smooth", `Did the ${t.test.word} fly smoothly, and go where you looked?`], ["view", "Did you sit right in the seat, and could you see where you were going?"], ["looks", t.test.looks]];
  const one = (i) => (i < q.length ? t.ask(q[i][1], "Yes", "No", (a) => { d[q[i][0]] = a; one(i + 1); }) : t.done());
  return one(0);
}

const seat = (t) => { try { return t.p.getComponent("minecraft:riding")?.entityRidingOn; } catch { return undefined; } };
const stands = (e) => { try { return e.isOnGround || e.getProperty("mcrpg:height") === 0; } catch { return false; } };
const push = (p) => { try { return p.inputInfo.getMovementVector(); } catch { return { x: 0, y: 0 }; } };
const jumps = (p) => { try { return p.isJumping || p.inputInfo.getButtonState(InputButton.Jump) === ButtonState.Pressed; } catch { return false; } };

function tick(t) {
  const { d, p } = t;
  if (d.step === "end") return;
  if (d.step === "place") { if (!t.ship && seat(t)?.typeId === t.test.type) t.ship = seat(t); if (t.ship?.isValid) go(t, "ride"); return; }
  if (!t.ship?.isValid && d.step !== "sink") { if (seat(t)?.typeId !== t.test.type) { d.wrong = d.wrong ? `${d.wrong}+gone` : "gone"; questions(t); return; } t.ship = seat(t); }
  const on = seat(t)?.id === t.ship.id, l = on ? { ...t.ship.location } : { ...p.location };
  if (d.step === "ride") { if (on) { t.start ??= { ...l }; t.good("You're on"); go(t, t.back ?? "fly"); t.was = l; } return; }
  if (on) measure(t, l);
  if (d.step === "sink") {
    if (t.ship.isValid && !stands(t.ship) && t.now() - t.at < 600) return;
    d.sank ??= t.ship.isValid && stands(t.ship) ? `${((t.now() - t.at) / 20).toFixed(0)}s` : "no";
    if (!p.isOnGround && !p.isInWater && t.now() - t.at < 900) return;   // he's still floating down
    if (d.sank === "no") d.wrong = d.wrong ? `${d.wrong}+sink` : "sink";
    questions(t); return;
  }
  if (!on) {
    if (d.step === "off" && t.high) { d.offAt = Math.round(t.last - t.start.y); go(t, "sink"); return; }
    if (d.step !== "off") d.thrown++; t.back = d.step; t.high = false; t.say(d.step === "off" ? "That was too low. Get on again, go higher, then get off." : "You're off. Get on again."); d.step = "ride"; return;
  }
  t.last = l.y; t.high = l.y - t.start.y >= HIGH && !stands(t.ship);
  if (d.step === "fly") {
    if (d.stuck >= DEAD && d.far < 3) { t.bad("It doesn't move, so I write that down"); fail(t, "move"); return; }
    if (d.flat >= DEAD && d.up < 1) { t.bad("It doesn't go up, so I write that down"); fail(t, "rise"); return; }
    if (d.up >= UP && d.far >= FAR && d.turned >= TURN) go(t, "land");
  } else if (d.step === "land") {
    if (!stands(t.ship)) { t.calm = 0; return; }
    if (++t.calm >= 3) { d.landed = true; t.good("Landed"); go(t, "off"); }
  }
}
/** While he's on it: how fast, how high, does it go where he looks, and does it answer stick and jump? */
function measure(t, l) {
  const { d, p, was } = t; t.was = l; d.secs += EVERY / 20;
  if (!was || !t.start) return;
  const step = flat(l, was) / EVERY, rise = (l.y - was.y) / EVERY, m = push(p), look = p.getViewDirection();
  d.top = Math.max(d.top, dist(l, was) / EVERY); d.up = Math.max(d.up, l.y - t.start.y); d.far = Math.max(d.far, flat(l, t.start));
  if (Math.hypot(m.x, m.y) > 0.3) { d.stick += EVERY; if (step < 0.01 && Math.abs(rise) < 0.01) d.stuck += EVERY; }
  if (jumps(p)) { d.jump += EVERY; if (rise < 0.01) d.flat += EVERY; }
  if (step < 0.08) return;
  const way = heading(l.x - was.x, l.z - was.z);
  if (d.far > 5) { t.first ??= way; d.turned = Math.max(d.turned, degrees(way, t.first)); }
  if (m.y > 0.7 && Math.abs(m.x) < 0.3 && Math.hypot(look.x, look.z) > 0.3) { d.off += degrees(way, heading(look.x, look.z)); d.n++; }
}
