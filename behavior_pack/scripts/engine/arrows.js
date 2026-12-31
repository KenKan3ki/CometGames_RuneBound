// Runebound phase 5 (Ranger): real arrows that skills shoot (Power Shot, Volley, Rain of Arrows...).
// A skill arrow is a vanilla arrow owned by the player, so it flies, hits and gives kill credit like any other.
// It carries a tag so it never counts as a normal arrow (no Focus, no "Arrow hits a mob" cast) and it can't be
// picked up: it's removed as soon as it hits a block. Its skill can add effects when it hits a mob or a block.
// Runes work on it too: Homing steers it, Pierce, Fork and Ricochet send new arrows on from where it hit, and the ones
// that change damage or do something to a mob run when the arrow's own damage lands (skillArrowHurt).
import { system } from "@minecraft/server";
import { isPlayer } from "./player.js";
import * as V from "./vec.js";
import { runHook, runeBoost } from "./runes.js";
import { giveBack, noteHit, takeHealth, wasJustHit } from "./hits.js";

export const SKILL_TAG = "mcrpg_skill_arrow";
/** @type {Map<string, any>} arrow id -> { ctx, o, dir, speed, pierce, forks, bounces, until, applied } */
const live = new Map();

/**
 * Shoot one arrow. o: { from, dir, speed (blocks per tick, a full bow shot is about 3), onMob(mob, arrowLoc),
 * onBlock(loc), type ("minecraft:arrow"), full (health points it still takes when the game protects the mob from it because it was
 * hit a moment ago: for arrows that come right after each other), applies (onMob calls ctx.apply, so the runes' effects run there) }.
 * Returns the arrow entity, or undefined.
 */
export function shootArrow(ctx, o = {}) {
  const dir = V.norm(o.dir ?? ctx.dir), from = o.from ?? V.add(ctx.origin, V.scale(dir, 0.8)), speed = o.speed ?? 3;
  let e;
  try { e = ctx.dim.spawnEntity(o.type ?? "minecraft:arrow", from); } catch { return undefined; }
  if (!e) return undefined;
  try { e.addTag(SKILL_TAG); } catch { /* old entity */ }
  shove(e, dir, speed, ctx.player);
  const m = ctx.mod ?? {}, child = !!o.child;
  live.set(e.id, { ctx, o, dir, speed, onMob: o.onMob, onBlock: o.onBlock, until: system.currentTick + 400,
    pierce: o.pierce ?? (child ? 0 : m.pierce ?? 0), forks: child ? 0 : m.forks ?? 0, bounces: o.bounces ?? (child ? 0 : m.bounces ?? 0), skip: new Set(o.skip ?? []) });
  if (m.homing && !o.straight) steer(e, m.homing);
  return e;
}
function shove(e, dir, speed, owner) {
  try {
    const p = e.getComponent?.("minecraft:projectile");
    if (p) { p.owner = owner; p.shoot(V.scale(dir, speed)); } else e.applyImpulse?.(V.scale(dir, speed));
  } catch { /* unloaded */ }
}

/** Homing: every 2 ticks, turn the arrow toward the mob nearest its path (up to `deg` degrees a tick). */
function steer(e, deg) {
  const id = system.runInterval(() => {
    const a = live.get(e.id);
    if (!a || a.done || !e.isValid || system.currentTick > a.until - 340) { system.clearRun(id); return; }
    const at = e.location;
    let best, score = -Infinity;
    for (const mob of a.ctx.mobsNear(at, 20)) {
      if (a.skip.has(mob.id)) continue;
      const to = V.sub(V.up(mob.location, 0.9), at), d = V.len(to) || 1, facing = V.dot(V.scale(to, 1 / d), a.dir);
      if (facing > 0.5 && facing * 2 - d / 20 > score) { best = to; score = facing * 2 - d / 20; }
    }
    if (!best) return;
    const to = V.norm(best), angle = Math.acos(Math.max(-1, Math.min(1, V.dot(a.dir, to)))) * 180 / Math.PI;
    if (angle < 1) return;
    const t = Math.min(1, (deg * 2) / angle);
    a.dir = V.norm(V.add(V.scale(a.dir, 1 - t), V.scale(to, t)));
    shove(e, a.dir, a.speed, a.ctx.player);
  }, 2);
}

/** Is this one of the skills' arrows? */
export function isSkillArrow(projectile) {
  try { return !!projectile && (live.has(projectile.id) || projectile.hasTag?.(SKILL_TAG)); } catch { return false; }
}
/** Done with it, but remembered a moment: its hurt event may come after its hit event. */
const finish = (a) => { a.done = true; a.until = system.currentTick + 10; };

/** A skill arrow hit a mob (events/bow.js projectileHitEntity). */
export function skillArrowHitMob(projectile, mob) {
  const a = live.get(projectile.id);
  if (!a || a.done) return;
  finish(a);
  if (!a.ctx.isFoe(mob)) return;   // your own pet or a party member was in the way: it's only an arrow
  if (a.o.full && wasJustHit(mob) && !a.hurtDone) { a.hurtDone = true; a.ctx.sure().hurt(mob, a.o.full, "projectile", "steel"); }
  noteHit(mob);   // 0.22.1: the arrow just protected it: Power Shot's extra damage must count anyway (hits.js)
  const { ctx, o, dir } = a;
  a.marked = ctx.isMarked(mob);
  try { a.onMob?.(mob, projectile.location); } catch (e) { console.warn(`[runebound] arrow: ${e}`); }
  // what the runes do to a mob (Ignite, Mark, Force...): the skill's own ctx.apply does it when it has one
  if (!o.applies && ctx.mod?.runes?.length) { try { ctx.apply(mob, { damage: 0 }, dir, "steel"); } catch (e) { console.warn(`[runebound] arrow runes: ${e}`); } }
  let at; try { at = V.up(mob.location, 1); } catch { at = projectile.location; }
  if (a.pierce > 0) shootArrow(ctx, { ...o, child: true, straight: true, from: V.add(at, V.scale(dir, 1.3)), dir, speed: a.speed, pierce: a.pierce - 1, skip: [mob.id] });
  if (a.forks > 0) for (const deg of [-35, 35]) { const d = V.rotY(dir, deg); shootArrow(ctx, { ...o, child: true, straight: true, from: V.add(at, V.scale(d, 1.3)), dir: d, speed: a.speed * 0.8, skip: [mob.id] }); }
}

/** A skill arrow's own damage landed (events/damage.js entityHurt): the runes that change damage or react to it. */
export function skillArrowHurt(projectile, mob, damage) {
  let a; try { a = live.get(projectile?.id); } catch { return; }
  if (!a || a.hurtDone || !(damage > 0) || !mob?.isValid) return;
  a.hurtDone = true;
  const { ctx } = a;
  if (mob.typeId === "minecraft:player" && !ctx.isFoe(mob)) { giveBack(mob, damage); return; }   // a party member: your arrow takes nothing
  const marked = a.marked ?? ctx.isMarked(mob);   // marked before this arrow, not by it
  if (!ctx.mod?.runes?.length && !marked && (ctx.mod?.powerRatio ?? 1) === 1) return;
  noteHit(mob);
  let h; try { h = mob.getComponent("minecraft:health"); } catch { return; }
  const max = h?.effectiveMax || 20, before = Math.min(max, (h?.currentValue ?? 0) + damage);
  const grow = isPlayer(mob) ? 1 : ctx.grow ?? 1;
  const mult = (ctx.mod.powerRatio ?? 1) / (isPlayer(mob) ? ctx.grow ?? 1 : 1) * (marked ? 1.25 : 1) * runeBoost(ctx, mob, { hp: before, max });
  let dealt = damage;
  if (mult > 1) dealt += takeHealth(mob, damage * (mult - 1), { cause: "projectile", damagingEntity: ctx.player }, () => ctx.onKill(mob));
  else if (mult < 1) { giveBack(mob, damage * (1 - mult)); dealt = damage * mult; }
  a.dealt = dealt;
  const leech = ctx.mod.leech ?? 0;
  if (leech > 0) ctx.heal(ctx.player, dealt / grow * leech);
  runHook(ctx, "onDamage", mob, dealt);
  if (!mob.isValid || (h?.currentValue ?? 1) <= 0) ctx.onKill(mob);
}

/** What an arrow took in all, for the seals that add a share of it (Pin). */
export const arrowDealt = (projectile, damage) => live.get(projectile?.id)?.dealt ?? damage;

const NORMALS = { Up: { x: 0, y: 1, z: 0 }, Down: { x: 0, y: -1, z: 0 }, North: { x: 0, y: 0, z: -1 }, South: { x: 0, y: 0, z: 1 }, East: { x: 1, y: 0, z: 0 }, West: { x: -1, y: 0, z: 0 } };
/** A skill arrow hit a block: it bounces (Ricochet), or does its effect; then it's removed so it can't be picked up. */
export function skillArrowHitBlock(projectile, loc, face, point) {
  const a = live.get(projectile.id);
  if (a && !a.done) {
    finish(a);
    const n = NORMALS[face];
    if (a.bounces > 0 && n && point) {
      const dir = V.sub(a.dir, V.scale(n, 2 * V.dot(a.dir, n)));
      a.ctx.sound("random.click", point);
      a.ctx.burst(point, "steel", { count: 6, speed: 2, size: 0.1 });
      shootArrow(a.ctx, { ...a.o, child: true, from: V.add(point, V.scale(n, 0.3)), dir, speed: a.speed, bounces: a.bounces - 1, pierce: a.pierce });
    } else { try { a.onBlock?.(loc); } catch (e) { console.warn(`[runebound] arrow: ${e}`); } }
  }
  system.runTimeout(() => { try { if (projectile.isValid) projectile.remove(); } catch { /* gone */ } }, 1);
}

/** Forget arrows that flew off and never hit anything (events/loops.js, every second). */
export function tickArrows() {
  const now = system.currentTick;
  for (const [id, a] of live) if (a.until < now) live.delete(id);
}
export const __test = { live };
