// 0.66.0 How the summons and the Ranger's hawk fight. After John's test on his PS5, Dec 30: six of the eleven never hit anything, the flying ones "stay in
// the dive animation and never get any closer", and after a switch of mode "they only stop when the thing is dead". What was wrong, and what this does:
//  - The game stopped them too far from their target to hit it. Now it only walks them there (component group mcrpg:fighting: Old Strawjack's way, which
//    works in the game: a delayed_attack that never strikes), and this script swings and lands the hit.
//  - The game can't fly a mob to a target on the ground. A script flies them now, in a fight and after it: helper_fly.js.
//  - The game never forgets a target. So a summon can only attack while there is somebody it may fight (event mcrpg:engage), and lets go on the very
//    tick there isn't (mcrpg:cease). The Risen do that too; their hits are the game's own (helper_hits.js).
// Whom they may fight: wants() in helper_hits.js. The pictures follow two properties, not the game's own target: mcrpg:hunt (it's fighting) and
// mcrpg:strike (it swings, or charges a shot). tools/summon_fight.py puts all of this into the entity files.
// shortcut: one tag for everybody's summons, so another player's may walk to your target first; a tag for each player if that ever shows.
// A mob that somebody fights wears the tag mcrpg_prey, so that the game walks to that one and no other.
import { system, world } from "@minecraft/server";
import * as V from "./vec.js";
import { alive, bodyOf, isFriend, playerOf } from "./helper_aim.js";
import { BOLTS, lineTo, shoot } from "./helper_bolts.js";
import { escort, fight, held, perch, wing } from "./helper_fly.js";
import { riderOf } from "./beasts.js";
import { HAWK } from "./hawk.js";
import { __test as rest, enemyInReach, foeOf, foesNear, land, modeOf, wants } from "./helper_hits.js";
import { HELPERS } from "./helper_stats.js";
import { onOrder } from "./orders.js";
import { isRisen } from "./necro.js";
import { postOf } from "./summons.js";

const melee = (id, reach, hit, every, more) => ({ damage: HELPERS[id].hit, reach, hit, every, sees: 14, ...more });
const shot = (bolt, charge, every, more) => ({ bolt, charge, every, sees: BOLTS[bolt].range - 2, ...more });
/** reach: blocks between the two bodies; hit: ticks from the start of the swing to the blow in its clip; every: ticks from one attack to the next (longer than the clip);
 *  charge: ticks before a shot leaves; sees: how far it looks for an enemy; fly: blocks a tick, and for those that keep their distance how far (hold) and how high above it (up);
 *  dive: how high above its enemy it goes first; lands: it comes down beside you; walks: it walks there; floats: it has no legs and rests just above the ground
 *  (walk: blocks a tick; leap: ticks it crouches before it jumps into the air; flap: that sound, its volume and pitch). */
export const KINDS = {
  "mcrpg:spirit_wolf": melee("mcrpg:spirit_wolf", 1.2, 4, 20),
  "mcrpg:stone_golem": melee("mcrpg:stone_golem", 2, 12, 26),
  "mcrpg:thorn_guardian": melee("mcrpg:thorn_guardian", 1.8, 12, 26),   // its roots: summons.js minionHit
  "mcrpg:spindle_spider": melee("mcrpg:spindle_spider", 1.8, 9, 26),
  "mcrpg:crystal_beetle": melee("mcrpg:crystal_beetle", 1.8, 10, 22),
  "mcrpg:frost_mammoth": melee("mcrpg:frost_mammoth", 2, 18, 34),
  "mcrpg:storm_raven": melee("mcrpg:storm_raven", 1.6, 12, 27, { fly: { speed: 0.42, lands: true, walks: true, walk: 0.055, leap: 5, flap: ["mob.phantom.flap", 0.5, 1.5] } }),
  [HAWK]: melee(HAWK, 1.7, 8, 18, { fly: { speed: 0.5, dive: 4, lands: true, walks: true, walk: 0.06, leap: 5, flap: ["mob.phantom.flap", 0.5, 1.3] }, sees: 20 }),
  "mcrpg:wisp": shot("mcrpg:wisp_bolt", 14, 30, { fly: { speed: 0.3, hold: 5, up: 1.2, lands: true, floats: true, walk: 0.08, leap: 6, flap: ["mob.allay.idle", 0.6, 1.2] } }),
  "mcrpg:frost_sprite": shot("mcrpg:frost_shard", 14, 46, { fly: { speed: 0.3, hold: 5, up: 1.2 } }),
  "mcrpg:ember_imp": shot("mcrpg:ember_bolt", 18, 42),
  "mcrpg:rune_sentinel": shot("mcrpg:rune_bolt", 15, 54),
  "mcrpg:spirit_dragon": { sees: 14, fly: { speed: 0.34, hold: 3.5, up: 0.8, lands: true, walks: true, walk: 0.07, leap: 9, flap: ["mob.enderdragon.flap", 0.35, 1.3] } },   // its breath: beasts.js
  "mcrpg:sky_manta": { sees: 0, fly: { speed: 0.34, lands: true, floats: true, walk: 0.13, leap: 7, flap: ["mob.enderdragon.flap", 0.3, 1.6] } },   // fights nobody
};
const RISEN = { sees: 16, risen: true };
export const PREY = "mcrpg_prey";
const LOOK = 5;        // ticks between two looks around
const LEASH = 24;      // blocks from you: farther away it fights nobody
const SETTLE = 60;     // a summon that just came is still busy with its entrance (3 s at most)
const LOST = 60;       // ticks it remembers an enemy it can't see
/** @type {Map<string, any>} id -> { e, kind, since, foe, seen, on, swing, charge, next, rise, side, and what helper_fly.js keeps } */
const fights = new Map();
let loop;

/** Every second (events/loops.js): the helpers a player has near them. */
export function watchFights(list) {
  for (const e of list) {
    const kind = KINDS[e.typeId] ?? (isRisen(e) ? RISEN : undefined);
    if (kind && !fights.has(e.id)) fights.set(e.id, { e, kind, since: system.currentTick, next: 0, seen: -99, side: Math.random() < 0.5 ? 1 : -1 });
  }
  if (fights.size && loop === undefined) loop = system.runInterval(tick, 1);
}
const tell = (e, event) => { try { e.triggerEvent(event); } catch { /* gone */ } };
const show = (e, what, on) => { try { e.setProperty(`mcrpg:${what}`, on); } catch { /* gone */ } };

// ---- who ----
/** Near enough to you, or to the spot it guards: nobody chases a mob out of the world. The Rune Sentinel stands where it is. */
const near = (e, mob) => { const home = e.typeId === "mcrpg:rune_sentinel" ? undefined : postOf(e) ?? playerOf(e)?.location; return !home || Math.hypot(mob.location.x - home.x, mob.location.z - home.z) <= LEASH; };
const fair = (e, mob) => alive(mob) && !isFriend(mob, e) && wants(e, mob) && near(e, mob);   // a friend: you may have switched your party on
function pick(f, now) {
  const { e } = f, list = foesNear(e, f.kind.sees).filter((m) => near(e, m)), first = list[0], old = f.foe;
  if (old && fair(e, old)) {
    if (list.some((m) => m.id === old.id)) f.seen = now;
    if (first && first.id !== old.id && first.id === foeOf(e)) { f.seen = now; return first; }   // you turned to another one
    if (now - f.seen < LOST) return old;
  }
  if (first) { f.seen = now; return first; }
  // the one you fight, though it can't see it (in a pit, round a corner): it goes and looks
  const id = foeOf(e), mob = id && world.getEntity(id);
  return mob && mob.dimension.id === e.dimension.id && fair(e, mob) && V.dist(mob.location, e.location) < LEASH ? mob : undefined;
}
/** Somebody to fight: it may attack. */
function engage(f, foe) {
  if (f.foe?.id !== foe.id) release(f);
  f.foe = foe; tag(foe, true);
  if (f.on) return;
  f.on = true;
  if (f.kind.fly?.lands) wing(f, true); if (f.e.typeId !== HAWK) tell(f.e, "mcrpg:engage");
  if (!f.kind.risen) show(f.e, "hunt", true);
}
/** Nobody left: it lets go at once. */
function cease(f) {
  const { e } = f;
  release(f); f.foe = f.swing = f.charge = undefined;
  if (f.on === false) return;
  f.on = false;
  if (!f.kind.sees) return;
  if (e.typeId !== HAWK) tell(e, "mcrpg:cease");
  if (!f.kind.risen) { show(e, "hunt", false); show(e, "strike", false); }
}
function tag(mob, on) { try { if (on !== mob.hasTag(PREY)) { if (on) mob.addTag(PREY); else mob.removeTag(PREY); } } catch { /* gone */ } }
/** Its enemy isn't prey any more, unless another one is still at it. */
function release(f) { const mob = f.foe; if (mob && ![...fights.values()].some((g) => g !== f && g.foe?.id === mob.id)) tag(mob, false); }
// a mob that was saved with the world in the middle of a fight: whoever wants it now will say so again
world.afterEvents.entityLoad.subscribe(({ entity }) => tag(entity, false));
/** You switched the mode: whatever they were doing is over. */
onOrder.push((player, helpers) => { for (const e of helpers) { const f = fights.get(e.id); if (f?.foe) cease(f); } });

/** Toward this place. */
const face = (f, at) => { const l = f.e.location, x = at.x - l.x, z = at.z - l.z; if (!f.kind.fly && Math.hypot(x, z) > 0.1) f.e.setRotation({ x: 0, y: Math.atan2(-x, z) * 180 / Math.PI }); };   // the ones in the air: helper_fly.js

// ---- attacks ----
function strike(f, now) {
  const { e, kind } = f, s = f.swing;
  if (s) {
    if (!s.done && now >= s.at) {
      s.done = true;
      const mob = enemyInReach(e, kind.reach + 1, s.mob);   // it may have stepped back a little
      if (mob) land(e, mob, kind);
      if (kind.fly) f.rise = now + Math.round(kind.every * 0.3);
    }
    if (now >= s.end) { show(e, "strike", false); f.swing = undefined; }
    return;
  }
  if (now < f.next || now % 2) return;
  const mob = enemyInReach(e, kind.reach, f.foe);
  if (!mob) return;
  f.swing = { mob, at: now + kind.hit, end: now + kind.every - 4 }; f.next = now + kind.every;
  show(e, "strike", true); face(f, mob.location);
}
/** Somebody it can hit from where it is: its enemy first. */
function aim(f) {
  const { e, kind } = f, far = BOLTS[kind.bolt].range, here = bodyOf(e).center;
  for (const mob of [f.foe, ...foesNear(e, kind.sees)]) if (V.dist(bodyOf(mob).center, here) <= far + bodyOf(mob).extent.x) { const line = lineTo(e, mob); if (line) return { mob, line }; }
  return undefined;
}
function fire(f, now) {
  const { e, kind } = f;
  if (f.charge) {
    if (now < f.charge.at) { if (now % 2 && f.charge.mob.isValid) face(f, f.charge.mob.location); return; }   // it may be gone from the world by now
    f.charge = undefined; show(e, "strike", false);
    const a = aim(f); if (a) shoot(e, kind.bolt, a.mob, a.line); else f.next = now + 10;   // it went behind something: not into a wall
    return;
  }
  if (now < f.next || now % 2) return;
  const a = aim(f); if (!a) return;
  f.charge = { at: now + kind.charge, mob: a.mob }; f.next = now + kind.every;
  show(e, "strike", true); face(f, a.mob.location);
}

function tick() {
  const now = system.currentTick; let i = 0;
  for (const [id, f] of fights) {
    i++;
    if (rest.rest || !f.e.isValid) { release(f); fights.delete(id); continue; }
    try {
      if (now - f.since < SETTLE) continue;
      if (f.foe && !fair(f.e, f.foe)) cease(f);
      if ((now + i) % LOOK === 0) { const foe = !f.kind.sees || now < (f.blind ?? 0) || (f.e.typeId === HAWK && held(f.e)) ? undefined : pick(f, now); if (foe) engage(f, foe); else cease(f); }
      if (f.kind.fly && f.on !== undefined) {   // once it has looked round for the first time
        if (!f.kind.sees && riderOf(f.e)) { wing(f, true); f.v = undefined; }
        else if (modeOf(f.e) === "standby") { if (!f.kind.fly.lands || !perch(f, f.wait ??= { ...f.e.location }, now, true)) f.v = undefined; }
        else { f.wait = undefined; if (f.foe) fight(f, now); else escort(f, now); }
      }
      if (!f.foe || f.kind.risen) continue;
      if (f.kind.bolt) fire(f, now); else if (f.kind.hit) strike(f, now);
    } catch (x) {   // the edge of the loaded world, or it's gone: back to you, and nothing to fight for two seconds
      if (!f.told && f.e.isValid && !/unloaded|LocationIn|LocationOut/i.test(`${x?.name} ${x}`)) { f.told = true; console.warn(`[runebound] ${f.e.typeId} fight: ${x}`); }   // a real mistake: once for each helper
      f.blind = now + 40; f.v = undefined; try { cease(f); } catch { /* gone */ } if (!f.e.isValid) fights.delete(id);
    }
  }
  if (!fights.size && loop !== undefined) { system.clearRun(loop); loop = undefined; }
}
export const __test = { fights };
