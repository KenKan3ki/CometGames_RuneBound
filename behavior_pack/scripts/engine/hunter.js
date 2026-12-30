// The Ranger's own arrows, when a skill changed them: Eagle Eye (they fly straight and hit harder) and Marked Prey (25% more to one mob).
// Skill arrows (arrows.js) take care of themselves; this is about the plain ones from the bow and crossbow.
import { system } from "@minecraft/server";
import * as FX from "./fx.js";
import * as V from "./vec.js";
import { takeHealth } from "./hits.js";
import { notify } from "./notify.js";
import { attempt } from "./attempt.js";
import { st } from "./state.js";

const prey = new Map();     // mob id -> { by, until }
const eagles = new Map();   // arrow id -> { mult, until }
/** Your arrows deal 25% more to this mob. */
export function huntMark(e, player, ticks) {
  prey.set(e.id, { by: player.id, until: system.currentTick + ticks });
  if (prey.size > 100) for (const [id, p] of prey) if (p.until < system.currentTick) prey.delete(id);
}
/** The next `n` arrows of this player, within `ticks`. The arrow that just left the bow isn't one of them. */
export function eagleEye(player, n, mult, ticks) { const now = system.currentTick; st(player).eagle = { n, mult, from: now + 3, until: now + ticks }; }

/** A plain arrow left the bow or crossbow (events/bow.js): with Eagle Eye on, it keeps its line. */
export function arrowFlew(player, arrow) {
  const s = st(player), g = s.eagle, now = system.currentTick;
  if (!g || now < g.from) return false;
  if (g.n <= 0 || now > g.until) { s.eagle = undefined; return false; }
  let v; try { v = arrow.getVelocity(); } catch { return false; }
  const speed = V.len(v);
  if (speed < 0.5) return false;
  g.n--;
  eagles.set(arrow.id, { mult: g.mult, until: now + 200 });
  if (eagles.size > 60) for (const [id, e] of eagles) if (e.until < now) eagles.delete(id);
  notify(player, g.n ? `§aEagle Eye: §7${g.n} more` : "§aEagle Eye: §7last one", 30);
  const dir = V.norm(player.getViewDirection());
  let k = 0;
  const id = system.runInterval(() => {
    try {
      if (!arrow.isValid || ++k > 40 || V.len(arrow.getVelocity()) < 0.3) { system.clearRun(id); return; }
      arrow.getComponent("minecraft:projectile")?.shoot(V.scale(dir, speed));
      FX.glow(arrow.dimension, arrow.location, FX.elementOf("gold"), { size: 0.12, life: 0.3 });
    } catch { system.clearRun(id); }
  }, 2);
  return true;
}
/** One of this player's plain arrows hurt a mob for `damage` (events/damage.js): the extra from Eagle Eye and Marked Prey. */
export function plainArrowHurt(player, arrow, mob, damage) {
  const now = system.currentTick, p = prey.get(mob.id), g = arrow && eagles.get(arrow.id);
  let mult = p && p.by === player.id && p.until > now ? 1.25 : 1;
  if (g) { mult *= g.mult; eagles.delete(arrow.id); }
  if (mult > 1) takeHealth(mob, damage * (mult - 1), { quiet: true, cause: "projectile", damagingEntity: player });
}
// ---- 0.28.0 Venom Tips: your next arrows that hit do something more, plain ones and the ones skills shoot
export function tipArrows(player, n, ticks, fn, ctx) { st(player).tips = { n, until: system.currentTick + ticks, fn, ctx }; }
/** Arrows left with something on the tip. */
export const tipsLeft = (player) => { const t = st(player).tips; return t && t.until >= system.currentTick ? t.n : 0; };
/** An arrow of this player hurt a mob (events/damage.js). A skill's arrow can have two hurt events at once: that's still one arrow. */
export function tippedHurt(player, mob) {
  const t = st(player).tips, now = system.currentTick;
  if (!t || !tipsLeft(player) || !mob?.isValid || (t.last === mob.id && now - t.at <= 1)) return;
  t.n--; t.last = mob.id; t.at = now;
  attempt("tipped arrow", () => t.fn(mob, t.ctx.sure(), t.n));
}
export const __test = { prey, eagles };
