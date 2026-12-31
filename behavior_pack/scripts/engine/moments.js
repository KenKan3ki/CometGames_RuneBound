// Things skills leave waiting on a player or a mob: "for 10 seconds, each of your hits...", "the next hit you take...", "if it dies
// in the next 6 seconds...". Kept on the player (state.js) or by mob id here, and set off by the events (melee, damage, life).
// Skills use them as ctx.onEachHit, ctx.onNextHurt, ctx.softLanding, ctx.onDeath and ctx.startBeat (skill_kit.js).
import { system } from "@minecraft/server";
import { attempt } from "./attempt.js";
import { isQuiet, giveBack, takeHealth, wasSkill } from "./hits.js";
import { st } from "./state.js";

/** Every melee hit of this player for `ticks`: fn(mob, ctx). One of each key: the same skill again starts over. */
export function eachHit(player, key, ticks, fn, ctx) { (st(player).eachHit ??= {})[key] = { until: system.currentTick + ticks, fn, ctx }; }
/** The next hit a mob lands on this player within `ticks`: fn({ by, damage }, ctx). */
export function nextHurt(player, key, ticks, fn, ctx) { (st(player).nextHurt ??= {})[key] = { until: system.currentTick + ticks, fn, ctx }; }
/** How many ticks one of those still waits (0: it isn't waiting). */
export function waiting(player, kind, key) { const w = st(player)[kind]?.[key]; return w ? Math.max(0, w.until - system.currentTick) : 0; }

/** This player hit a mob (events/melee.js). */
export function hitNow(player, mob) {
  const all = st(player).eachHit;
  if (!all) return;
  for (const [key, w] of Object.entries(all)) {
    if (w.until < system.currentTick) { delete all[key]; continue; }
    attempt("each hit", () => { if (mob?.isValid) w.fn(mob, w.ctx.sure()); });
  }
}
/** A mob hurt this player (events/damage.js). */
export function hurtNow(player, by, damage) {
  const s = st(player), all = s.nextHurt;
  if (!all) return;
  s.nextHurt = undefined;
  for (const w of Object.values(all)) if (w.until >= system.currentTick) attempt("next hurt", () => w.fn({ by, damage }, w.ctx.sure()));
}

// ---- A mob that does something when it dies (Plague Touch)
const dying = new Map();   // mob id -> { until, fn, ctx }
export function onDeath(mob, ticks, fn, ctx) {
  dying.set(mob.id, { until: system.currentTick + ticks, fn, ctx });
  if (dying.size > 100) for (const [id, w] of dying) if (w.until < system.currentTick) dying.delete(id);
}
/** A mob died (events/life.js). */
export function diedNow(mob) {
  const w = dying.get(mob?.id);
  if (!w) return;
  dying.delete(mob.id);
  if (w.until < system.currentTick || !w.ctx.player.isValid) return;
  let at; try { at = { ...mob.location }; } catch { return; }
  attempt("on death", () => w.fn(at, w.ctx.sure()));
}

// ---- The Bard's Metronome: a beat every second. A hit up to 3 ticks early or late is on it (a touch screen isn't exact)
export const BEAT = 20, BEAT_SLACK = 3;
export function startBeat(player, ticks) { const now = system.currentTick; st(player).beat = { from: now, until: now + ticks + BEAT_SLACK }; }
export function onBeat(player) {
  const b = st(player).beat, now = system.currentTick;
  if (!b || now > b.until || now - b.from < BEAT - BEAT_SLACK) return false;   // the first beat comes a second after you start it
  const t = (now - b.from) % BEAT;
  return t <= BEAT_SLACK || t >= BEAT - BEAT_SLACK;
}

// ---- 0.28.0: more of the same
/** Each time this player deals damage to a mob, with a weapon or a skill, for `ticks`: fn(mob, damage, ctx) (Bloodlust). */
export function onDealt(player, key, ticks, fn, ctx) { (st(player).onDealt ??= {})[key] = { until: system.currentTick + ticks, fn, ctx }; }
export function dealtNow(player, mob, damage, plain = damage) {
  const all = st(player).onDealt;
  if (!all) return;
  for (const [key, w] of Object.entries(all)) {
    if (w.until < system.currentTick) { delete all[key]; continue; }
    attempt("dealt", () => w.fn(mob, damage, w.ctx, plain));
  }
}

const exposed = new Map();   // mob id -> { until, mult }: takes more damage from everyone (Sunder)
export function expose(mob, ticks, mult) {
  const now = system.currentTick;
  exposed.set(mob.id, { from: now + 1, until: now + ticks, mult });   // not the hit that opened it: its event comes on the same tick or the next
  if (exposed.size > 100) for (const [id, w] of exposed) if (w.until < now) exposed.delete(id);
}
/** A mob was hurt (events/damage.js): what an exposed one takes on top. */
export function exposedHurt(mob, damage, by) {
  const w = exposed.get(mob?.id);
  if (!w || system.currentTick <= w.from || w.until < system.currentTick || !(damage > 0) || isQuiet(mob)) return;
  takeHealth(mob, damage * w.mult, { quiet: true, cause: "entityAttack", damagingEntity: by });
}

/** Parry: the next hit on this player within `ticks` does nothing, then fn({ by }, ctx). Resistance V keeps the hit out; what still gets through is healed back. */
export function guardNext(player, ticks, fn, ctx) {
  st(player).parry = { until: system.currentTick + ticks, fn, ctx };
  try { player.addEffect("resistance", ticks, { amplifier: 4, showParticles: false }); } catch { /* left */ }
}
export const guarding = (player) => (st(player).parry?.until ?? 0) >= system.currentTick;
/** Something hit this player (events/damage.js, from the hit itself and from its damage). True if it was parried. */
export function parried(player, by, damage = 0) {
  const s = st(player), now = system.currentTick, w = s.parry;
  if (w && w.until >= now) {
    s.parry = undefined; s.parriedAt = now;
    system.runTimeout(() => { try { if (!guarding(player)) player.removeEffect("resistance"); } catch { /* left */ } }, 2);
    attempt("parry", () => w.fn({ by }, w.ctx.sure()));
  } else if (now - (s.parriedAt ?? -99) > 1) return false;
  if (damage > 0) giveBack(player, damage);
  return true;
}

/** Bodyguard: for `ticks`, `guard` takes half of what mobs do to `friend`. */
export function guardFriend(guard, friend, ticks, fn, ctx) { st(friend).guard = { by: guard, until: system.currentTick + ticks, fn, ctx }; }
/** Song of Thorns: mobs that hit this player for the next `ticks`: fn({ by }, ctx). */
export function thorns(player, ticks, fn, ctx) { st(player).thorns = { until: system.currentTick + ticks, fn, ctx }; }
/** A mob hurt this player (events/damage.js). */
export function guardsAnswer(player, by, damage) {
  const s = st(player), now = system.currentTick, g = s.guard, t = s.thorns;
  if (t && t.until >= now && by?.isValid) attempt("thorns", () => t.fn({ by }, t.ctx.sure()));
  if (!g || g.until < now || !g.by?.isValid || g.by.id === player.id || !(damage > 0)) return;
  giveBack(player, damage / 2);
  attempt("bodyguard", () => g.fn({ by, damage: damage / 2 }, g.ctx));
}

// ---- 0.39.0
/** Bleeding: what each mob still has to lose, so Open Wounds can take it all at once. */
const bleeding = new Map();   // mob id -> Set of { left, until }
export function startBleed(mob, hp, ticks) {
  const b = { left: hp, until: system.currentTick + ticks + 5 }, all = bleeding.get(mob.id) ?? new Set();
  for (const x of all) if (x.until < system.currentTick) all.delete(x);
  all.add(b); bleeding.set(mob.id, all);
  if (bleeding.size > 100) for (const [id, set] of bleeding) if ([...set].every((x) => x.until < system.currentTick || x.left <= 0)) bleeding.delete(id);
  return b;
}
/** How much it still has to bleed; with `take`, it stops bleeding. */
export function bleedLeft(mob, take = false) {
  let n = 0;
  for (const b of bleeding.get(mob?.id) ?? []) if (b.until >= system.currentTick) { n += b.left; if (take) b.left = 0; }
  return n;
}

/** Soul Chain: for `ticks`, a share of the damage to one of these mobs also hits the others. */
const chained = new Map();   // mob id -> { mobs, until, share, ctx }
let passing = false;         // the shared damage isn't shared again
export function chainSouls(mobs, ticks, share, ctx) {
  const c = { mobs, until: system.currentTick + ticks, share, ctx };
  for (const m of mobs) chained.set(m.id, c);
  if (chained.size > 100) for (const [id, x] of chained) if (x.until < system.currentTick) chained.delete(id);
}
/** A mob was hurt (events/damage.js). */
export function chainedHurt(mob, damage) {
  const c = chained.get(mob?.id);
  if (passing || !c || c.until < system.currentTick || !(damage > 0) || isQuiet(mob)) return;
  if (c.tick === system.currentTick && c.n > 12) return;   // a crowd of hits on one tick
  c.n = c.tick === system.currentTick ? c.n + 1 : 1; c.tick = system.currentTick;
  for (const o of c.mobs) {
    if (!o.isValid || o.id === mob.id) continue;
    passing = true;
    try { takeHealth(o, damage * c.share, { quiet: true, cause: "magic", damagingEntity: c.ctx.player }, () => c.ctx.onKill(o)); } finally { passing = false; }
    attempt("soul chain", () => c.ctx.streak(c.ctx.v.up(mob.location, 1), c.ctx.v.up(o.location, 1), "shadow", { step: 0.4, size: 0.12, color: [0.3, 0.9, 0.85] }));
  }
}

/** Players who died in the last 30 seconds (Resurrection): { id, name, at, loc, dim }. */
const fallen = new Map();
export const FALLEN_TICKS = 600;
export function playerFell(player) { try { fallen.set(player.id, { id: player.id, name: player.name, at: system.currentTick, loc: { ...player.location }, dim: player.dimension }); } catch { /* gone */ } }
export function fallenNear(dim, loc, r, ours = (_id) => true) {
  const now = system.currentTick;
  for (const [id, f] of fallen) if (now - f.at > FALLEN_TICKS) fallen.delete(id);
  return [...fallen.values()].filter((f) => ours(f.id) && f.dim.id === dim.id && Math.hypot(f.loc.x - loc.x, f.loc.y - loc.y, f.loc.z - loc.z) <= r).sort((a, b) => b.at - a.at)[0];
}
/** Bring them back now, or as soon as they have pressed Respawn. fn(player) once they stand there. */
export function callBack(f, fn) { f.fn = fn; }
/** A player is back in the world (events/life.js playerSpawn): called back to where they fell? */
export function playerBack(player) {
  const f = fallen.get(player.id);
  if (!f?.fn || system.currentTick - f.at > FALLEN_TICKS) return;
  fallen.delete(player.id);
  system.runTimeout(() => { if (player.isValid) attempt("resurrection", () => f.fn(player)); }, 3);
}
export const forgetFallen = (id) => fallen.delete(id);

// ---- 0.44.0
/** Each swing of this player's weapon that does damage, for `ticks`: fn(mob, damage, ctx). Skills don't count (Blood Oath, Twin Shadow). */
export function onSwing(player, key, ticks, fn, ctx) { (st(player).onSwing ??= {})[key] = { until: system.currentTick + ticks, fn, ctx }; }
/** This player hurt a mob (events/damage.js). True if it was a swing of their weapon. */
export function swungNow(player, mob, damage, cause) {
  if (cause !== "entityAttack" || wasSkill(mob) || isQuiet(mob)) return false;
  const all = st(player).onSwing;
  if (!all) return true;
  for (const [key, w] of Object.entries(all)) {
    if (w.until < system.currentTick) { delete all[key]; continue; }
    attempt("swing", () => { if (mob?.isValid) w.fn(mob, damage, w.ctx.sure()); });
  }
  return true;
}
/** Each mob this player kills in the next `ticks`: fn(where, ctx) (Endless Fury). */
export function onEachKill(player, key, ticks, fn, ctx) { (st(player).eachKill ??= {})[key] = { until: system.currentTick + ticks, fn, ctx }; }
/** They killed one (events/life.js). */
export function killedNow(player, loc) {
  const all = st(player).eachKill;
  if (!all) return;
  for (const [key, w] of Object.entries(all)) {
    if (w.until < system.currentTick) { delete all[key]; continue; }
    attempt("each kill", () => w.fn(loc, w.ctx.sure()));
  }
}
