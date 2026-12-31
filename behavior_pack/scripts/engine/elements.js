// Runebound phase 4: element marks and reactions (the table in Part 2 of the design doc).
//
// A hit with an element marks the mob for a few seconds (Wet, Chilled, Burning, Poisoned, Rooted, Holy, Shadow;
// standing in water counts as Wet). A later hit with another element cashes the mark in:
//   Wet + Storm      Shocked: the hit jumps to every wet mob within 6 blocks and stuns for 1 s
//   Wet + Frost      Frozen: can't move for 2 s; a heavy hit (earth, or a Fighter or axe hit) shatters it for bonus damage
//   Chilled + Fire   Melt: one big extra hit, then the chill is gone
//   Burning + Wind   Firestorm: the fire spreads to mobs within 4 blocks
//   Burning + Water or Frost   Steam: a cloud that blinds mobs in it and puts the fire out
//   Poisoned + Fire  Blast: a small blast (breaks no blocks, spares you)
//   Rooted + Fire    Wildfire: burns twice as long
//   Holy and Shadow  Cancel: both marks are removed
// Marks live in memory only (they last seconds). Every hit through ctx.apply() goes through hitWithElement().
import { system } from "@minecraft/server";
import * as FX from "./fx.js";
import { notify } from "./notify.js";
import { isPlayer } from "./player.js";
import { answerNow } from "./seal_hooks.js";
import { st } from "./state.js";
import * as V from "./vec.js";

/** Which mark each element leaves. Arcane, void, ender, earth and steel leave none. */
export const MARK_OF = { water: "wet", frost: "chilled", fire: "burning", poison: "poisoned", nature: "rooted", holy: "holy", shadow: "shadow" };
export const MARK_TICKS = 120;          // 6 seconds
const marks = new Map();                // entity id -> { mark: untilTick }
const cooldown = new Map();             // entity id -> tick: one reaction per mob every 10 ticks, so chains can't loop

/** The marks a mob has now (Wet also when it stands in water). */
export function marksOf(e) {
  const now = system.currentTick, m = marks.get(e.id) ?? {}, out = new Set();
  for (const [k, until] of Object.entries(m)) if (until > now) out.add(k);
  try { if (e.isInWater) out.add("wet"); } catch { /* ignore */ }
  return out;
}
function setMark(e, k, ticks = MARK_TICKS) {
  const m = marks.get(e.id) ?? {};
  m[k] = system.currentTick + ticks;
  marks.set(e.id, m);
  if (marks.size > 300) { const now = system.currentTick; for (const [id, x] of marks) if (Object.values(x).every((t) => t < now)) marks.delete(id); }
}
function clearMark(e, k) { const m = marks.get(e.id); if (m) delete m[k]; }

/** A short reaction label over the mob, its sound and its burst. */
function show(ctx, e, label, el, sound) {
  const at = V.up(e.location, 1.2);
  try { FX.burst(ctx.dim, at, FX.elementOf(el), { count: 18, speed: 4, size: 0.18, life: 0.5 }); } catch { /* ignore */ }
  try { FX.ring(ctx.dim, at, FX.elementOf(el), { radius: 0.3, count: 16, speed: 4, size: 0.14, life: 0.4 }); } catch { /* ignore */ }
  if (sound) ctx.sound(sound, at, { volume: 0.7, pitch: 1.2 });
  notify(ctx.player, `§e${label}!`, 25);
  ctx.jobXp?.(2);   // a reaction is a Mage's job done well (and a Fighter with an imbue seal's)
  answerNow(ctx.player, "onReaction", ctx, e, label);   // Conductor
}
const stun = (ctx, e, ticks) => { ctx.effect(e, "slowness", ticks, 255); ctx.effect(e, "weakness", ticks, 255); };

/**
 * A hit with element `el` landed on mob `e` (called by ctx.apply after the damage). Cashes in a mark with a reaction,
 * else leaves this element's mark. heavy = an earth, axe or Fighter hit (shatters Frozen). Returns the reaction name.
 */
export function hitWithElement(ctx, e, el, dealt = 0, heavy = false) {
  if (!e?.isValid || ctx.chained) return undefined;
  const now = system.currentTick;
  const have = marksOf(e), plain = dealt / (isPlayer(e) ? 1 : ctx.grow ?? 1);   // without growth: hurt() adds it to the reaction
  let reaction;
  const twice = ctx.mod?.catalyst ? 2 : 1;   // the Mage's Catalyst rune: a reaction deals, stuns and burns double
  const surge = (st(ctx.player).surge ?? 0) > now;   // Elemental Surge
  const more = (o = {}) => ctx.with({ chained: true, dmgMult: (ctx.dmgMult ?? 1) * twice * (surge ? 1.5 : 1), mod: { ...(ctx.mod ?? {}), sure: ctx.mod?.sure || twice > 1, runes: [] }, ...o });
  if (now - (cooldown.get(e.id) ?? -99) >= 10) {
    if (have.has("frozen") && (heavy || el === "earth")) {
      clearMark(e, "frozen"); reaction = "Shatter";
      more().hurt(e, 6, "magic", "frost");
      try { FX.shard(ctx.dim, V.up(e.location, 1), FX.elementOf("frost"), { count: 16, speed: 5 }); } catch { /* ignore */ }
      show(ctx, e, reaction, "frost", "random.glass");
    } else if (have.has("wet") && el === "storm") {
      clearMark(e, "wet"); reaction = "Shocked";
      const sub = more();
      for (const o of ctx.mobsNear(e.location, 6)) {
        if (o.id === e.id || !marksOf(o).has("wet")) continue;
        sub.hurt(o, Math.max(3, plain * 0.6), "lightning", "storm"); stun(ctx, o, 20 * twice); clearMark(o, "wet");
        ctx.streak?.(V.up(e.location, 1), V.up(o.location, 1), "storm", { step: 0.3, size: 0.12 });
      }
      stun(ctx, e, 20 * twice);
      show(ctx, e, reaction, "storm", "random.explode");
    } else if (have.has("wet") && el === "frost") {
      clearMark(e, "wet"); setMark(e, "frozen", 40 * twice); reaction = "Frozen";
      stun(ctx, e, 40 * twice); ctx.effect(e, "mining_fatigue", 40, 2);
      show(ctx, e, reaction, "frost", "random.glass");
    } else if (have.has("chilled") && el === "fire") {
      clearMark(e, "chilled"); reaction = "Melt";
      more().hurt(e, Math.max(6, plain), "fire", "fire");
      show(ctx, e, reaction, "fire", "random.fizz");
    } else if (have.has("burning") && el === "wind") {
      reaction = "Firestorm";
      for (const o of ctx.mobsNear(e.location, 4)) { if (o.id !== e.id) { ctx.burn(o, 4 * twice); setMark(o, "burning"); } }
      try { FX.ring(ctx.dim, V.up(e.location, 0.5), FX.elementOf("fire"), { radius: 0.5, count: 40, speed: 8, size: 0.2, life: 0.5 }); } catch { /* ignore */ }
      show(ctx, e, reaction, "fire", "mob.blaze.shoot");
    } else if (have.has("burning") && (el === "water" || el === "frost")) {
      clearMark(e, "burning"); reaction = "Steam";
      try { e.extinguishFire?.(true); } catch { /* ignore */ }
      for (const o of ctx.mobsNear(e.location, 3)) ctx.effect(o, "blindness", 60 * twice, 0);
      try { FX.smoke(ctx.dim, V.up(e.location, 1), FX.elementOf("water"), { color: [0.92, 0.92, 0.95], count: 24, speed: 1.5, radius: 1.2, size: 0.3, life: 1.6 }); } catch { /* ignore */ }
      show(ctx, e, reaction, "water", "random.fizz");
    } else if (have.has("poisoned") && el === "fire") {
      clearMark(e, "poisoned"); reaction = "Blast";
      const at = V.up(e.location, 0.8), sub = more();
      for (const o of ctx.mobsNear(at, 3)) sub.hurt(o, 6, "fire", "fire");
      try { FX.ring(ctx.dim, at, FX.elementOf("poison"), { radius: 0.4, count: 30, speed: 7, size: 0.2, life: 0.4 }); } catch { /* ignore */ }
      show(ctx, e, reaction, "poison", "random.explode");
    } else if (have.has("rooted") && el === "fire") {
      clearMark(e, "rooted"); reaction = "Wildfire";
      ctx.burn(e, 10 * twice);
      show(ctx, e, reaction, "fire", "fire.ignite");
    } else if ((have.has("holy") && el === "shadow") || (have.has("shadow") && el === "holy")) {
      clearMark(e, "holy"); clearMark(e, "shadow"); reaction = "Cancel";
      show(ctx, e, reaction, "arcane", "random.orb");
      return reaction;   // a cancel leaves no new mark either
    }
    if (cooldown.size > 300) for (const [id, t] of cooldown) if (now - t >= 10) cooldown.delete(id);
    if (reaction) { cooldown.set(e.id, now); if (surge) { ctx.restoreMana(5); ctx.rise(V.up(ctx.player.location, 0.4), "arcane", { count: 8, radius: 0.6, size: 0.13, life: 0.6 }); } if (twice > 1) notify(ctx.player, `§6Catalyst: §e${reaction} x2!`, 30); }
  }
  const mk = MARK_OF[el];
  if (mk && !(reaction === "Steam" && mk === "wet")) setMark(e, mk);
  return reaction;
}

export const __test = { marks, cooldown, setMark };
