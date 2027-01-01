// The sigil bosses have more health than Minecraft gives them, by the level of the nearest player (John: "Yes, tougher Warden", then "do 2": the others too).
// 0.73.0 had the Warden. The Breeze stays out: trials send several, and levels.js already grows it.
//
// The health is set when a fight starts: once a second while nothing has hurt the boss yet, or at the first hit. A boss can stand there for weeks (an Elder
// Guardian) or wait 100 blocks away (the dragon), so the moment it came into the world says nothing about who fights it.
//   boost    Health Boost, where the whole stays under about 1,000, the most it can give
//   bend     the Wither and the dragon are immune to it, and their own files stay untouched for other add-ons. So their health bar stays as it is, and each tick
//            it's put where it belongs: `left` of `all` shows as bar * (left / all) ^ bend. It bends because a hit bigger than the bar kills: this keeps
//            the bar fuller than the share that's left, and it's the real number once that is smaller.
import { system, world } from "@minecraft/server";
import { classOf, levelOf } from "./classes.js";
import { stageAt } from "./helper_growth.js";

/** each: twice this from level 11, 3 times from 21, 4 from 31, 5 from 41. Up to level 10 a boss keeps its own health. */
const TOUGH = {
  "minecraft:elder_guardian": { each: 200, boost: true },
  "minecraft:ender_dragon": { each: 250, bend: 0.5 },   // it flies, and only its head takes full damage
  "minecraft:wither": { each: 500, bend: 0.7 },
  "minecraft:warden": { each: 500, bend: 0.1 },         // it shows no bar
};
const ALL = "mcrpg:boss_health", FAR = 160, FOREVER = 20000000;
/** @type {Map<string, any>} boss id -> { e, kind, all, was: its bar a tick ago, hurt } */
const bosses = new Map();
let run;

export const isTough = (e) => !!TOUGH[e?.typeId];
/** What the bar shows with this much health left, and back. */
const barOf = (w, h, left) => Math.min(left, h.effectiveMax * (left / w.all) ** w.kind.bend);
const leftOf = (w, h, bar) => Math.max(bar, w.all * (bar / h.effectiveMax) ** (1 / w.kind.bend));
const healthOf = (e) => e.getComponent("minecraft:health");

function add(e) {
  const kind = TOUGH[e?.typeId];
  if (!kind || bosses.has(e.id)) return;
  try {
    const all = e.getDynamicProperty(ALL);
    bosses.set(e.id, { e, kind, all: typeof all === "number" ? all : 0, was: healthOf(e).currentValue, hurt: false });
    run ??= system.runInterval(tick, 1);
  } catch { /* gone */ }
}
/** The health it should have for the nearest player: 0 is its own, undefined means nobody is near. */
function wanted({ e, kind }) {
  let near, best = FAR;
  for (const p of world.getAllPlayers()) {
    if (!p.isValid || p.dimension.id !== e.dimension.id || !classOf(p)) continue;
    const d = Math.hypot(p.location.x - e.location.x, p.location.z - e.location.z);
    if (d < best) { best = d; near = p; }
  }
  const stage = near && stageAt(levelOf(near));
  return stage && kind.each * (1 + stage);
}
/** Set its health for this fight. `bar`: what it had before the hit that started it. */
function start(w, h, bar) {
  const all = wanted(w);
  if (all === undefined || all === w.all) return;
  if (w.kind.boost) {
    const fx = w.e.getEffect("health_boost"), own = h.effectiveMax - (fx ? 4 * (fx.amplifier + 1) : 0), lost = Math.max(0, h.effectiveMax - h.currentValue);
    if (fx) w.e.removeEffect("health_boost");
    if (all > own) w.e.addEffect("health_boost", FOREVER, { amplifier: Math.round((all - own) / 4) - 1, showParticles: false });
    system.runTimeout(() => { try { const now = healthOf(w.e); if (now.currentValue > 0) now.setCurrentValue(Math.max(1, now.effectiveMax - lost)); } catch { /* gone */ } }, 1);
  } else w.was = bar;
  w.all = all; w.e.setDynamicProperty(ALL, all);
}
function tick() {
  const look = system.currentTick % 20 === 0;
  for (const [id, w] of bosses) {
    try {
      const h = w.e.isValid ? healthOf(w.e) : undefined, now = h?.currentValue ?? 0;
      if (!h || now <= 0) { bosses.delete(id); continue; }
      if (look && now >= h.effectiveMax - 0.01) { w.hurt = false; start(w, h, now); }
      if (w.kind.boost || w.all <= h.effectiveMax || now === w.was) { w.was = now; continue; }
      // healed by end crystals: the same share of its health as in the game. Before the first hit it's the Wither still charging up
      const left = now < w.was ? leftOf(w, h, w.was) - (w.was - now) : w.hurt ? leftOf(w, h, w.was) + (now - w.was) * w.all / h.effectiveMax : leftOf(w, h, now);
      w.hurt ||= now < w.was;
      h.setCurrentValue(barOf(w, h, Math.min(w.all, left)));
      w.was = h.currentValue;
    } catch { bosses.delete(id); }
  }
  if (!bosses.size) { system.clearRun(run); run = undefined; }
}
world.afterEvents.entitySpawn.subscribe(({ entity }) => { try { add(entity); } catch { /* gone */ } });
world.afterEvents.entityLoad.subscribe(({ entity }) => add(entity));
world.afterEvents.worldLoad.subscribe(() => { for (const d of ["overworld", "nether", "the_end"]) for (const type in TOUGH) for (const e of world.getDimension(d).getEntities({ type })) add(e); });
world.afterEvents.entityHurt.subscribe(({ hurtEntity: e, damage }) => {
  if (!isTough(e)) return;
  add(e);
  const w = bosses.get(e.id);
  if (!w || w.all) return;
  try { const h = healthOf(e); if (h.currentValue > 0) start(w, h, Math.min(h.effectiveMax, h.currentValue + damage)); } catch { /* gone */ }
});
