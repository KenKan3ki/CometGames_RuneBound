// 0.72.0 Taunt (John, Dec 30: "Taunt first"). Until now it was only a mark that gave Rogues more damage; a mob turned to you only if the skill also hurt it.
// Scripts can't choose whom a mob attacks (Entity.target isn't in the stable API). But nearly every monster goes for whoever hurt it last (Mojang's
// behavior.hurt_by_target, before its nearest_attackable_target). So a taunt gives it a nudge: a hit of half a heart from you, handed back on the same tick,
// and its push undone. Again when somebody else hurts it or it hurts somebody else, and now and then in case it forgot.
// Minecraft protects a mob for half a second after a hit, but takes the part of a second hit that is above the first. So right after a friend's hit the
// nudge is half again as big, or a Rogue's daggers would leave it no moment to turn. If the mob hasn't the health for that, it waits for a gap.
// Not in the game's files for slime, magma cube, phantom, guardian, elder guardian and endermite: they take the nearest one, taunted or not.
import { system, world } from "@minecraft/server";
import { isHelper } from "./config.js";
import { alive } from "./helper_aim.js";
import { noteHit, wasJustHit } from "./hits.js";
import { hostile } from "./levels.js";
import { isPlayer } from "./player.js";
import * as V from "./vec.js";

export const FIRST = 10, AGAIN = 80, GAP = 10;   // ticks: before the first nudge (a pull ends first), between two if nothing happens, and at the least
const FAR = 32;
/** They leave you alone until somebody starts it, and a hit would bring the whole group: only once they're in a fight. */
const CALM = /^minecraft:(zombie_pigman|enderman|piglin)$/;
/** @type {Map<string, any>} mob id -> { mob, by, until, turns: goes for whoever hurt it, next, last: ticks of the nudges, over: how big the hit was that protects it now } */
const taunted = new Map();
const nudged = new Map();   // mob id -> { by, tick }
let loop;

/** `by` (a player or a summon) taunts this mob for `ticks`. Without `by`, or on a player or an animal, it's only the mark for the Rogue. */
export function taunt(mob, ticks = 200, by) {
  if (!mob?.id) return;
  const now = system.currentTick, was = isTaunted(mob) ? taunted.get(mob.id) : undefined;
  if (was && was.by?.id === by?.id) { was.until = Math.max(was.until, now + ticks); return; }
  const turns = !!by && !isPlayer(mob) && !isHelper(mob.typeId) && (hostile(mob) || mob.typeId === "minecraft:hoglin");
  const calm = CALM.test(mob.typeId) && !(was?.next < Infinity);
  taunted.set(mob.id, { mob, by, until: now + ticks, turns, next: calm ? Infinity : now + FIRST, last: -GAP, over: undefined });
  loop ??= system.runInterval(tick, 1);
}
export const isTaunted = (e) => (taunted.get(e?.id)?.until ?? 0) > system.currentTick;
/** Is this hurt event a nudge? It's no hit: no Rage, no seals, no summon that joins in. */
export function isNudge(mob, by) { const n = nudged.get(mob?.id); return !!n && n.by === by?.id && system.currentTick - n.tick <= 1; }

function tick() {
  const now = system.currentTick;
  for (const [id, t] of taunted) {
    if (t.until <= now || t.mob.isValid === false) { taunted.delete(id); continue; }
    if (!t.turns || now < t.next || now < t.last + GAP) continue;
    const n = !wasJustHit(t.mob) ? 1 : t.over === undefined ? 0 : t.over * 1.5 + 1;
    t.over = undefined;
    if (!n) continue;
    try { if (!nudge(t.mob, t.by, n)) continue; } catch { /* the edge of the loaded world */ }
    t.last = now; t.next = now + AGAIN;
  }
  for (const [id, n] of nudged) if (now - n.tick > 1) nudged.delete(id);
  if (!taunted.size && !nudged.size) { system.clearRun(loop); loop = undefined; }
}
/** false: not now, try again. */
function nudge(mob, by, n) {
  if (!alive(mob) || !alive(by) || by.dimension.id !== mob.dimension.id || V.dist(by.location, mob.location) > FAR) return true;
  const h = mob.getComponent("minecraft:health"), hp = h.currentValue, v = mob.getVelocity();
  if (hp <= n) {   // it must never kill
    if (n > 1) return false;
    h.setCurrentValue(hp + 1);
    if (h.currentValue <= 1) return true;
  }
  nudged.set(mob.id, { by: by.id, tick: system.currentTick });
  const hit = mob.applyDamage(n, { cause: /** @type {any} */ ("entityAttack"), damagingEntity: by });
  h.setCurrentValue(hp);
  if (!hit) { nudged.delete(mob.id); return n === 1; }   // armor swallowed the bigger one: wait for a gap. A plain one refused: it can't be hurt
  noteHit(mob);
  mob.clearVelocity(); mob.applyImpulse(v);
  return true;
}
world.afterEvents.entityHurt.subscribe(({ hurtEntity, damage, damageSource }) => {
  const by = damageSource?.damagingEntity, now = system.currentTick;
  if (!taunted.size || !by) return;
  const mine = taunted.get(hurtEntity?.id), its = taunted.get(by.id);
  if (mine && by.id === mine.by?.id) mine.next = now + AGAIN;   // it's yours
  else if (mine) { mine.next = now; mine.over = damage; }
  if (its && hurtEntity?.id !== its.by?.id) its.next = now;
});
