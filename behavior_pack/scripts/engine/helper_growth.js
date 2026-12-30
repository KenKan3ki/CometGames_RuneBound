// 0.47.0 The summons and risen grow with their player, at the same levels and as fast as the enemies do (levels.js growMob): at 11, 21, 31 and 41.
// Health: half of their own more each time (a zombie goes from 20 to 28, but hits up to five times as hard: this keeps the fight even). Hits: what a level of Strength adds, worked out here and not given as
// the effect, because Strength does nothing for a shot and would swallow Bolster's.
// One that already stands grows when its player gets there (summons.js and necro.js look every second; for the Ranger's hawk, helper_hits.js).
import { classOf, levelOf } from "./classes.js";
import { HELPERS } from "./helper_stats.js";
import { system } from "@minecraft/server";

export const MAX_STAGE = 4, GROW = 0.5;
/** How many times enemies and helpers have grown at this class level: 0 up to 10, then one every 10 levels. */
export const stageAt = (level) => Math.max(0, Math.min(MAX_STAGE, Math.floor((level - 1) / 10)));
export const stageOf = (player) => (classOf(player) ? stageAt(levelOf(player)) : 0);
/** A hit of `n` with this many levels of Strength, as Bedrock counts it. */
export function stronger(n, stage) { for (let k = 0; k < stage; k++) n = n * 1.3 + 1; return n; }

const STAGE = "mcrpg:stage", KEEP = "mcrpg:health";   // on the helper: its stage; { extra: points from the staff, more: a rune's share, times: 2 for a champion }
const FOREVER = 20000000;
const read = (e, key) => { try { return e.getDynamicProperty(key); } catch { return undefined; } };
const boostOf = (e) => { try { const f = e.getEffect("health_boost"); return f ? 4 * (f.amplifier + 1) : 0; } catch { return 0; } };

/** Its health at a stage: { own: without the boost, boost } (the game's Health Boost comes in steps of 4). */
export function healthAt(type, stage, { extra = 0, more = 0, times = 1 } = {}) {
  const own = HELPERS[type].health * times;
  return { own, boost: 4 * Math.round((own * (1 + GROW * stage) * (1 + more) + extra - own) / 4) };
}
function setBoost(e, points) {
  if (points < boostOf(e)) e.removeEffect("health_boost");
  if (points > 0) e.addEffect("health_boost", FOREVER, { amplifier: points / 4 - 1, showParticles: false });
}
/** A helper that was just called: its health for its player's level, and the share of it that it starts with. */
export function startHealth(player, e, keep = {}, share = 1) {
  if (!HELPERS[e?.typeId]) return;
  const stage = stageOf(player), { own, boost } = healthAt(e.typeId, stage, keep);
  try {
    e.setDynamicProperty(STAGE, stage); e.setDynamicProperty(KEEP, JSON.stringify(keep));
    setBoost(e, boost);
  } catch { return; }
  // a champion's bigger body comes a tick later, and so can the boost
  const fill = () => { try { const h = e.getComponent("minecraft:health"); h.setCurrentValue(Math.min(h.effectiveMax, own + boost) * share); } catch { /* gone */ } };
  if (boost || share !== 1 || keep.times > 1) { fill(); system.runTimeout(fill, 2); }
}
/** Every second: the helpers whose player has reached the next stage grow, and get the health they grew by. */
export function growHelpers(player, list) {
  if (!list.length) return;
  const stage = stageOf(player);
  for (const e of list) {
    const was = read(e, STAGE);
    if (was === stage || !HELPERS[e.typeId]) continue;
    try {
      const old = boostOf(e), text = read(e, KEEP);
      // one from before 0.47.0 (a hawk: 0.52.0) knows nothing: what it has is the Golden Staff's, and what its world may have saved of its old, lower health is made up for
      const times = read(e, "mcrpg:champion") ? 2 : 1;
      const keep = typeof text === "string" ? JSON.parse(text) : { extra: 2 * old + HELPERS[e.typeId].health * times - e.getComponent("minecraft:health").effectiveMax, times };
      const { own, boost } = healthAt(e.typeId, stage, keep), gain = typeof was === "number" ? boost - old : own + boost;
      e.setDynamicProperty(STAGE, stage); e.setDynamicProperty(KEEP, JSON.stringify(keep));
      setBoost(e, boost);
      if (gain > 0) system.runTimeout(() => { try { const h = e.getComponent("minecraft:health"); if (h.currentValue > 0) h.setCurrentValue(Math.min(h.effectiveMax, h.currentValue + gain)); } catch { /* gone */ } }, 2);
    } catch { /* gone */ }
  }
}
/** How many times harder than its file says this helper hits now (hits.js helperMult). A pet: 1. */
export function hitGrowth(e) {
  const h = HELPERS[e?.typeId];
  return h?.hit ? stronger(h.hit, Number(read(e, STAGE)) || 0) / (h.file ?? h.hit) : 1;
}
