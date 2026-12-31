// 0.73.0: a mob with several times its health (levels.js growMob: the Warden). Minecraft's Health Boost stops at about 1,000 health, and changing the Warden's own
// file would undo other add-ons' changes to it. So its health bar stays 500, and every tick it gets most of what it lost back: a hit takes a fifth.
// shortcut: a hit bigger than what's left on the bar kills it, so it dies up to one such hit early; more health needs its own entity file.
import { system, world } from "@minecraft/server";

const TIMES = "mcrpg:tough";
const watched = new Map();   // mob id -> { e, times, was }
let run;

/** Make it last `times` as long, from now on and after a reload. */
export function toughen(e, times) { e.setDynamicProperty(TIMES, times); watch(e); }
function watch(e) {
  try {
    const times = e.getDynamicProperty(TIMES);
    if (!(times > 1) || watched.has(e.id)) return;
    watched.set(e.id, { e, times, was: e.getComponent("minecraft:health").currentValue });
    run ??= system.runInterval(tick, 1);
  } catch { /* gone */ }
}
function tick() {
  for (const [id, w] of watched) {
    try {
      const h = w.e.isValid && w.e.getComponent("minecraft:health"), now = h ? h.currentValue : 0;
      if (now <= 0) { watched.delete(id); continue; }
      if (now < w.was) h.setCurrentValue(w.was - (w.was - now) / w.times);
      w.was = h.currentValue;
    } catch { watched.delete(id); }
  }
  if (!watched.size) { system.clearRun(run); run = undefined; }
}
const WARDEN = "minecraft:warden";
world.afterEvents.entityLoad.subscribe(({ entity }) => { if (entity.typeId === WARDEN) watch(entity); });
world.afterEvents.worldLoad.subscribe(() => { for (const d of ["overworld", "nether", "the_end"]) for (const e of world.getDimension(d).getEntities({ type: WARDEN })) watch(e); });
