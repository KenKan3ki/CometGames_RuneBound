// Damage that lands even on a mob that was hurt a moment ago.
//
// Minecraft protects a mob for half a second (10 ticks) after a hit: a second hit in that time does nothing, or only the
// part above the first one. That's why a skill repeated on the same tick, or used right after your own swing, looked like it did
// nothing. Everything a skill deals (0.37.0: on every trigger), copies made by runes (Twin, Split, Fork...) and the extra damage runes give to arrows, pets and minions go through here: what the protection
// swallowed is taken from the mob's health directly, and a killing blow waits until the protection ends, so the kill counts.
import { system } from "@minecraft/server";
import { hitGrowth } from "./helper_growth.js";

export const SAFE_TICKS = 10;
const last = new Map();   // mob id -> tick it was last hurt

/** A mob was hurt just now (our own hits, and every hurt event from events/damage.js). A hit during the protection doesn't make it
 *  last longer, so only the first one counts (0.39.0: `landed` = it did all its damage, so the protection was over and starts again): an arrow that comes after it hits by itself, and must not be made up for a second time. */
export function noteHit(e, landed = false) {
  if (!e?.id || (wasJustHit(e) && !landed)) return;
  last.set(e.id, system.currentTick);
  if (last.size > 400) { const old = system.currentTick - 40; for (const [k, t] of last) if (t < old) last.delete(k); }
}
/** Was it hurt on an earlier tick, less than half a second ago? Then a hit now only did the part above that one. */
export const wasProtected = (e) => { const t = system.currentTick - (last.get(e?.id) ?? -99); return t > 0 && t < SAFE_TICKS; };
export const wasJustHit = (e) => system.currentTick - (last.get(e?.id) ?? -99) < SAFE_TICKS;

/** Which hurt events come from a skill and not from a swing: both have you as the one who hits (Blood Oath, Twin Shadow). */
const bySkill = new Map();   // mob id -> { n, tick }
export function skillHurt(e, cause) {
  if (cause !== "entityAttack" || !e?.id) return;
  const now = system.currentTick, w = bySkill.get(e.id);
  if (w && now - w.tick <= 2) { w.n++; w.tick = now; } else bySkill.set(e.id, { n: 1, tick: now });
  if (bySkill.size > 200) for (const [id, x] of bySkill) if (now - x.tick > 2) bySkill.delete(id);
}
/** Was this hurt event a skill's? Each one counts once. */
export function wasSkill(e) {
  const w = bySkill.get(e?.id);
  if (!w || w.n < 1 || system.currentTick - w.tick > 2) return false;
  w.n--;
  return true;
}

/** How much of a skill's hit is growth (growth.js), for what counts damage in the hurt event: your bar, healing, XP. Each one counts once. */
const grownHits = new Map();   // mob id -> [{ cause, times, tick }]
export function noteGrown(e, cause, times) {
  const now = system.currentTick, list = (grownHits.get(e.id) ?? []).filter((x) => now - x.tick <= 2);
  list.push({ cause, times, tick: now });
  grownHits.set(e.id, list);
  if (grownHits.size > 200) for (const [id, l] of grownHits) if (!(now - l.at(-1)?.tick <= 2)) grownHits.delete(id);
}
/** This hurt event's damage without the growth. */
export function ungrown(e, damage, cause) {
  const list = grownHits.get(e?.id), i = list ? list.findIndex((x) => x.cause === cause && system.currentTick - x.tick <= 2) : -1;
  return i < 0 ? damage : damage / list.splice(i, 1)[0].times;
}

/** Health a mob lost to skills and seals on this tick. A swing's hurt event comes after them, so the health it had before the swing is what's left + the swing + this. */
const taken = new Map();   // mob id -> { tick, n }
export function took(e, n) {
  if (!(n > 0)) return;
  const now = system.currentTick, w = taken.get(e.id);
  if (w?.tick === now) w.n += n; else taken.set(e.id, { tick: now, n });
  if (taken.size > 200) for (const [id, x] of taken) if (x.tick < now) taken.delete(id);
}
export const takenNow = (e) => { const w = taken.get(e?.id); return w?.tick === system.currentTick ? w.n : 0; };

/** Who last hurt a mob: you, or something of yours. A mob that dies of fire, a fall and so on within BLAME ticks is still your kill, as in the game's own loot. */
const BLAME = 100, struck = new Map();   // mob id -> { by, tick }
export function struckBy(mob, by) {
  const now = system.currentTick;
  struck.set(mob.id, { by, tick: now });
  if (struck.size > 300) for (const [id, w] of struck) if (now - w.tick > BLAME) struck.delete(id);
}
/** It burns on: what lit it keeps counting for as long as that lasts. */
export function stillBurning(mob) { const w = struck.get(mob.id); if (w && system.currentTick - w.tick <= BLAME) w.tick = system.currentTick; }
/** A death's damage source, with whoever hurt the mob last if the game names nobody. */
export function blame(mob, source) {
  const w = source?.damagingEntity ? undefined : struck.get(mob?.id);
  if (!w || system.currentTick - w.tick > BLAME || !w.by.isValid) return source;
  return { cause: source?.cause, damagingProjectile: source?.damagingProjectile, damagingEntity: w.by };
}

/** Old Strawjack as a flock of crows: the game lets nothing hurt him, so health isn't taken directly either. */
const isFlock = (e) => e.typeId === "mcrpg:strawjack" && e.getProperty("mcrpg:state") === 2;

const healthOf = (e) => { try { return e.getComponent("minecraft:health"); } catch { return undefined; } };
const fireProof = (e, cause) => { try { return (cause === "fire" || cause === "lava") && !!e.getComponent("minecraft:fire_immune"); } catch { return false; } };

/** Take `amount` from a mob past its protection. opts: { cause, damagingEntity }. onDead runs if this kills it. */
export function takeHealth(e, amount, opts, onDead) {
  if (!e?.isValid || !(amount > 0) || fireProof(e, opts?.cause) || isFlock(e)) return 0;
  if (e.typeId === "minecraft:player") return waitHit(e, amount, opts, onDead);
  const h = healthOf(e);
  if (!h) return 0;
  if (h.currentValue - amount > 0.01) { h.setCurrentValue(h.currentValue - amount); took(e, amount); return amount; }
  const wait = Math.max(1, SAFE_TICKS + 1 - (system.currentTick - (last.get(e.id) ?? -99)));
  system.runTimeout(() => {
    if (!e.isValid) return;
    skillHurt(e, opts?.cause);
    try { e.applyDamage(Math.max(amount, healthOf(e)?.currentValue ?? 0) + 1, opts); } catch { return; }
    if (!e.isValid || (healthOf(e)?.currentValue ?? 0) <= 0) onDead?.();
  }, wait);
  return amount;
}

/** Players: what the protection would swallow lands as one hit the moment it ends, so their armor, extra hearts and Resistance count and
 *  the game itself says who killed them. Someone who's hit again and again can't put it off more than twice. */
const waiting = new Map();   // player id -> { n, opts, onDead, tries, quiet }
const lastHit = new Map(), quietAt = new Map();   // player id -> how big the last hit on them was; -> the tick a quiet hit landed
/** A player was hurt for `damage` (events/damage.js). */
export const sawHit = (e, damage) => { lastHit.set(e.id, damage); if (lastHit.size > 100) lastHit.delete(lastHit.keys().next().value); };
/** opts.quiet: a share of another hit (Soul Chain, Sunder). It must not be shared again when it lands. */
export const isQuiet = (e) => system.currentTick - (quietAt.get(e?.id) ?? -99) <= 1;
function waitHit(e, amount, { quiet = false, ...opts } = {}, onDead) {
  const w = waiting.get(e.id);
  if (w) { w.n += amount; w.opts = opts; w.quiet &&= quiet; w.onDead = onDead ?? w.onDead; return amount; }
  const hit = { n: amount, opts, onDead, tries: 0, quiet };
  waiting.set(e.id, hit);
  const land = () => {
    if (!e.isValid || !((healthOf(e)?.currentValue ?? 0) > 0)) { waiting.delete(e.id); return; }
    if (wasJustHit(e) && ++hit.tries < 3) { system.runTimeout(land, left(e)); return; }
    waiting.delete(e.id);
    const over = wasJustHit(e);
    // still protected after three tries: the game takes only the part above the hit before, so it has to be bigger than that one
    if (hit.quiet) quietAt.set(e.id, system.currentTick);
    skillHurt(e, /** @type {any} */ (hit.opts).cause);
    try { e.applyDamage(hit.n + (over ? lastHit.get(e.id) ?? 0 : 0), hit.opts); } catch { return; }
    noteHit(e, true);
    if (!e.isValid || !((healthOf(e)?.currentValue ?? 0) > 0)) hit.onDead?.();
  };
  system.runTimeout(land, left(e));
  return amount;
}
const left = (e) => Math.max(1, SAFE_TICKS - (system.currentTick - (last.get(e.id) ?? -99)));

/** Give a mob back part of a hit (a rune that makes arrows or minions weaker). */
export function giveBack(e, amount) {
  const h = e?.isValid && healthOf(e);
  if (h && h.currentValue > 0 && amount > 0) h.setCurrentValue(Math.min(h.effectiveMax ?? 999, h.currentValue + amount));
}

// ---- Pets and minions: a rune can point them at a mob (Pet Signal, Pack Tactics) or change how hard they hit
const signals = new Map();   // mob id -> { owner, until, mult }
export const HELPER_DMG = "mcrpg:dmg";   // on a minion or risen: damage multiplier from Empower or Pack
export function signal(mob, ownerId, ticks, mult) { signals.set(mob.id, { owner: ownerId, until: system.currentTick + ticks, mult }); if (signals.size > 100) signals.delete(signals.keys().next().value); }
/** How much harder (or softer) this pet, minion or risen hits this mob than its file says: how far it has grown (0.47.0), and the runes. */
export function helperMult(helper, mob, ownerId) {
  let mult = hitGrowth(helper);
  try { const v = helper.getDynamicProperty(HELPER_DMG); if (typeof v === "number") mult *= v; } catch { /* a vanilla pet */ }
  const s = signals.get(mob?.id);
  if (s && s.until > system.currentTick && s.owner === ownerId) mult *= s.mult;
  return mult;
}
/** A pet, minion or risen of `ownerId` hit `mob` for `damage` (events/damage.js): add or take what its growth and the runes change. */
export function helperHit(helper, mob, damage, ownerId) {
  const mult = helperMult(helper, mob, ownerId);
  if (mult === 1 || !mob?.isValid) return 0;
  if (mult < 1) { giveBack(mob, damage * (1 - mult)); return damage * (mult - 1); }
  return takeHealth(mob, damage * (mult - 1), { cause: "entityAttack", damagingEntity: helper });
}
