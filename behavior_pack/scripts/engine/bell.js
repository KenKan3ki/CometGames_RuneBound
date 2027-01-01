// The Call Bell (0.83.0, branch rune-machines): a bell run by a Call rune. Version A of John's six machines: "brings your summons and tamed pets back to you from far away".
// Nobody rides it and it has no screen. You use it:
//   with Refined Amethyst   the crystal goes in; the one that was in comes back to you
//   with an empty hand      it rings: everything of yours that answers comes to it. Crouching, it's packed up and its crystal comes back
// What answers: your summons and risen (the engine's mcrpg:owner) and every pet tamed to you, in the same world (Overworld, Nether, End) as the bell.
// Not a summon standing guard at a post (summons.js), and not one somebody is riding. Minecraft only lets the script see what's loaded, so a pet left in a
// place nobody is near can't hear it. Each ring that brings something costs COST of the 100 in a crystal; a ring that brings nothing costs nothing.
// Its Call rune burns while it has enough fuel for a ring (mcrpg:lit), and the bell swings for RING ticks after each (mcrpg:ring).
import { ItemStack, system } from "@minecraft/server";
import { giveItem } from "./book.js";
import { EMPTY, FULL, USED, crystal, fuelIn, give } from "./fuel.js";
import * as FX from "./fx.js";
import { roomIn } from "./models.js";
import { notify } from "./notify.js";
import { refuse } from "./refuse.js";
import { OWNER_KEY, postOf } from "./summons.js";
import { st } from "./state.js";

export const BELL = "mcrpg:rune_bell", COST = 5, RING = 50, AROUND = 2.5;
const KEY = "mcrpg:bell", CRYSTALS = new Set([FULL, USED, EMPTY]);

/** { c: fuel in its crystal, -1 with none; at: the tick it last rang } */
export function stateOf(bell) {
  try { const s = JSON.parse(String(bell.getDynamicProperty(KEY) ?? "")); if (s && typeof s.c === "number") return s; } catch { /* new */ }
  return { c: -1, at: -999 };
}
function save(bell, s) {
  bell.setDynamicProperty(KEY, JSON.stringify(s));
  const lit = s.c >= COST ? 1 : 0; if (bell.getProperty("mcrpg:lit") !== lit) bell.setProperty("mcrpg:lit", lit);
}
const backCrystal = (s) => (s.c < 0 ? undefined : s.c >= 100 ? new ItemStack(FULL, 1) : crystal(s.c));

/** world.beforeEvents.playerInteractWithEntity. True if it was the bell. */
export function onBell(ev) {
  const { player, target: bell } = ev;
  if (bell?.typeId !== BELL) return false;
  const s0 = st(player), again = system.currentTick - (s0.usedBellAt ?? -99) <= 8;   // holding the button repeats it
  s0.usedBellAt = system.currentTick; s0.sentAwayAt = system.currentTick;   // this press doesn't cast (send_away.js)
  ev.cancel = true;
  if (!again) system.run(() => { try { useBell(player, bell); } catch { /* left, or unloaded */ } });
  return true;
}
export function useBell(player, bell) {
  if (!bell.isValid || !player.isValid) return;
  const s = stateOf(bell), inv = player.getComponent("minecraft:inventory").container, slot = player.selectedSlotIndex, held = inv.getItem(slot);
  if (held && CRYSTALS.has(held.typeId)) {   // fuel in, the old crystal back
    const one = held.clone(); one.amount = 1; const old = backCrystal(s);
    if (held.amount > 1) { held.amount--; inv.setItem(slot, held); } else inv.setItem(slot, undefined);
    s.c = fuelIn(one); save(bell, s); if (old) give(player, old);
    FX.sound(bell.dimension, "chime.amethyst_block", bell.location, { pitch: 1.2 }); return;
  }
  if (held) { refuse(player); return; }
  if (player.isSneaking) {   // its crystal back, and the bell into your bag
    const c = backCrystal(s); if (c) give(player, c);
    FX.sound(bell.dimension, "random.pop", bell.location, { pitch: 0.8 }); bell.remove(); giveItem(player, "rune_bell"); return;
  }
  ring(player, bell, s);
}

/** Who answers this player's bell: theirs, loaded, in the bell's world, not at a post and not ridden. */
export function answering(player, bell) {
  let all = []; try { all = bell.dimension.getEntities({ excludeFamilies: ["inanimate"], excludeTypes: ["minecraft:player"] }); } catch { return []; }
  return all.filter((e) => {
    try {
      if (!e.isValid || e.id === bell.id) return false;
      let mine = false;
      try { mine = e.getDynamicProperty(OWNER_KEY) === player.id; } catch { /* no properties */ }
      if (!mine) { const t = e.getComponent("minecraft:tameable"); mine = !!t && t.isTamed && t.tamedToPlayerId === player.id; }
      if (!mine || postOf(e)) return false;
      const r = e.getComponent("minecraft:rideable"); return !(r && r.getRiders().length);
    } catch { return false; }
  });
}
/** Places around the bell, one for each that answers, on the ground and with room. Where there's none, the bell's own spot. */
export function spotsAround(bell, n) {
  const { x, y, z } = bell.location, dim = bell.dimension, out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / Math.max(n, 6)) * Math.PI * 2, r = AROUND + Math.floor(i / 6) * 1.2, at = { x: x + Math.cos(a) * r, z: z + Math.sin(a) * r };
    let found;
    for (let dy = 1; dy >= -2 && !found; dy--) {
      try {
        const by = Math.floor(y) + dy, under = dim.getBlock({ x: Math.floor(at.x), y: by - 1, z: Math.floor(at.z) });
        const feet = dim.getBlock({ x: Math.floor(at.x), y: by, z: Math.floor(at.z) }), head = dim.getBlock({ x: Math.floor(at.x), y: by + 1, z: Math.floor(at.z) });
        if (under && !roomIn(under) && !under.isLiquid && roomIn(feet) && roomIn(head)) found = { x: at.x, y: by, z: at.z };
      } catch { break; }
    }
    out.push(found ?? { x, y, z });
  }
  return out;
}
export function ring(player, bell, s = stateOf(bell)) {
  if (system.currentTick - (s.at ?? -999) < RING) return;   // still swinging
  if (s.c < COST) { refuse(player); return; }
  s.at = system.currentTick; save(bell, s);
  bell.setProperty("mcrpg:ring", 1);
  system.runTimeout(() => { try { if (bell.isValid) bell.setProperty("mcrpg:ring", 0); } catch { /* unloaded */ } }, RING);
  FX.sound(bell.dimension, "block.bell.hit", bell.location, { volume: 2, pitch: 0.8 });
  const come = answering(player, bell);
  if (!come.length) { system.runTimeout(() => { try { if (bell.isValid) FX.sound(bell.dimension, "block.bell.hit", bell.location, { pitch: 0.5 }); } catch { /* unloaded */ } }, 14); return; }   // nobody heard: a second, low ring, and no fuel used
  const spots = spotsAround(bell, come.length), dim = bell.dimension;
  come.forEach((e, i) => {
    try {
      e.teleport(spots[i], { dimension: dim, facingLocation: bell.location });
      dim.spawnParticle("minecraft:portal_reverse_particle", { x: spots[i].x, y: spots[i].y + 1, z: spots[i].z });
    } catch { /* left, or can't be moved */ }
  });
  s.c = Math.max(0, s.c - COST); save(bell, s);
  FX.sound(dim, "mob.endermen.portal", bell.location, { volume: 0.6, pitch: 1.3 });
  notify(player, `§d${come.length === 1 ? "1 came" : `${come.length} came`} to the bell`);
}
