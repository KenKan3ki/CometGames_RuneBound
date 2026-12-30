// Mobs that can't act: stunned ones (ctx.stun) and sleeping ones (the Bard's Lullaby: until something hurts them, events/damage.js
// calls wake() for every mob that gets hurt). Slowness and Weakness stop walking and hitting; still() and heldShot() stop the rest.
import { system } from "@minecraft/server";

const asleep = new Map();   // mob id -> { from, until }
const held = new Map();     // mob id -> until: no shots, no explosions (stunned and sleeping mobs)
const BOSSES = new Set(["minecraft:wither", "minecraft:ender_dragon", "minecraft:warden", "minecraft:elder_guardian"]);

/** Put a mob to sleep for `ticks`: it can't move or attack. Returns false for bosses. */
export function sleepMob(e, ticks) {
  if (!e?.isValid || BOSSES.has(e.typeId)) return false;
  const now = system.currentTick;
  try {
    e.addEffect("slowness", ticks, { amplifier: 6, showParticles: false });
    e.addEffect("weakness", ticks, { amplifier: 255, showParticles: false });
  } catch { return false; }
  asleep.set(e.id, { from: now, until: now + ticks });
  still(e, ticks);
  if (asleep.size > 200) for (const [id, s] of asleep) if (s.until < now) asleep.delete(id);
  return true;
}
/** It shoots nothing for `ticks`, and a creeper that was about to go off calms down. */
export function still(e, ticks) {
  const now = system.currentTick;
  held.set(e.id, now + ticks);
  if (held.size > 100) for (const [id, until] of held) if (until < now) held.delete(id);
  if (e.typeId !== "minecraft:creeper") return;
  for (let t = 0; t < ticks; t += 10) system.runTimeout(() => { try { if (e.isValid && isHeld(e)) e.triggerEvent("minecraft:stop_exploding"); } catch { /* it wasn't */ } }, t + 1);
}
export const isHeld = (e) => (held.get(e?.id) ?? 0) > system.currentTick;
/** A shot just appeared (events/bow.js): if a held mob made it, it's gone. */
export function heldShot(shot) {
  if (!held.size) return;
  system.run(() => { try { const owner = shot.isValid && shot.getComponent("minecraft:projectile")?.owner; if (owner && isHeld(owner)) shot.remove(); } catch { /* not a shot */ } });
}
export const isAsleep = (e) => (asleep.get(e?.id)?.until ?? 0) > system.currentTick;
/** Something hurt it. The hit that put it to sleep (on the same tick) doesn't count. */
export function wake(e) {
  const s = asleep.get(e?.id), now = system.currentTick;
  if (!s || now - s.from <= 1) return;
  asleep.delete(e.id); held.delete(e.id);
  if (s.until <= now || !e.isValid) return;
  try { e.removeEffect("slowness"); e.removeEffect("weakness"); } catch { /* gone */ }
}
