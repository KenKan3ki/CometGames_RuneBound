// When something doesn't work there is no text (John, Dec 30: "WE NEED TO REMOVE ALL OF THEM"): you hear it, and see it where the reason is.
//   bar    not enough mana, actions, souls...   your class bar glows on the card ("make the mana bar glow", for every class), a power-down hum
//   heart  not enough health                    your health bar glows, a heartbeat
//   who    not your class, or too low a level   your class picture glows, a low note
//   wait   not ready yet                        a fizz, and a mote for each part that is, grey for each that isn't (fizz())
//   far    nothing you aim at within reach      a wingbeat, and dots that run out ahead of you and go up in a puff
//   none   nothing around you                   the same wingbeat, and a grey ring that runs out from your feet
//   here   it can't work in this place          a low drone, and a small red cross in front of you
//   no     anything else                        a dull knock and a grey puff in front of you, or `at` the thing itself
// The glow is a code in the title (hud.js cardCodes) and a picture on the card (tools/hud/hud_card.py).
import { system } from "@minecraft/server";
import * as FX from "./fx.js";
import { st } from "./state.js";
import * as V from "./vec.js";

/** How long a glow lasts, and the least time between two of the same sound (a held button asks again and again). */
export const GLOW_TICKS = 24, SOUND_GAP = 12;
const SOUNDS = { bar: ["beacon.deactivate", 0.6, 1.7], heart: ["mob.warden.heartbeat", 1, 1.3], who: ["note.bass", 1, 0.7], no: ["note.bass", 0.8, 1], far: ["mob.phantom.flap", 0.9, 1.5], none: ["mob.phantom.flap", 0.9, 1.1], here: ["note.didgeridoo", 0.9, 0.8] };
const GREY = [0.4, 0.4, 0.43], RED = [0.9, 0.25, 0.2];
/** What the last three look like (0.69.0, John: "remove the error messages for the trinkets too"). */
const LOOKS = {
  far(player) {
    const { dimension: dim } = player, from = ahead(player), dir = player.getViewDirection();
    for (let k = 0; k < 6; k++) system.runTimeout(() => { try { FX.glow(dim, V.add(from, V.scale(dir, k * 0.9)), FX.elementOf("steel"), { size: 0.09 - k * 0.008, life: 0.35 }); if (k === 5) puff(dim, V.add(from, V.scale(dir, 5.4)), 0.12); } catch { /* unloaded */ } }, k + 1);
  },
  none(player) { FX.ring(player.dimension, V.up(player.location, 0.15), FX.elementOf("steel"), { count: 28, speed: 6, size: 0.1, life: 0.6, radius: 0.4 }); },
  here(player) {
    const at = ahead(player), side = V.norm(V.rotY(V.flat(player.getViewDirection()), 90));
    for (let k = -2; k <= 2; k++) for (const way of k ? [1, -1] : [1]) FX.glow(player.dimension, V.up(V.add(at, V.scale(side, k * 0.07)), k * way * 0.07), FX.elementOf("fire"), { size: 0.045, life: 0.7, color: RED });
  },
};
const puff = (dim, at, size) => FX.smoke(dim, at, FX.elementOf("steel"), { count: 5, speed: 0.6, size, life: 0.6, radius: 0.08, color: GREY });

/** Make a part of the card glow: "bar", "heart" or "who". */
export function glow(player, part) { (st(player).glow ??= {})[part] = system.currentTick + GLOW_TICKS; }
export const glowing = (player, part) => (st(player).glow?.[part] ?? 0) > system.currentTick;
/** A step in front of your eyes, a little low. */
const ahead = (player) => V.add(V.up(player.getHeadLocation(), -0.3), V.scale(player.getViewDirection(), 1.2));

/** Say no without words. `at`: the block or mob it's about. Always returns undefined, for `return refuse(...)`. */
export function refuse(player, why = "no", at = undefined) {
  const s = st(player), now = system.currentTick, key = at ? "at" : why;
  if (why === "bar" || why === "heart" || why === "who") glow(player, why);
  if (now - (s.refused?.[key] ?? -99) < SOUND_GAP) return;
  (s.refused ??= {})[key] = now;
  const [id, volume, pitch] = SOUNDS[why];
  try {
    player.playSound(id, { volume, pitch });
    if (LOOKS[why]) LOOKS[why](player);
    else if (at || why === "no") FX.smoke(player.dimension, at ?? ahead(player), FX.elementOf("steel"), { count: at ? 8 : 5, speed: 0.6, size: at ? 0.2 : 0.09, life: 0.6, radius: at ? 0.35 : 0.08, color: GREY });
  } catch { /* left, or unloaded */ }
}
/** Not ready yet: a fizz, and `n` motes of an element side by side for what is there already, of `all` (the rest are grey). */
export function fizz(player, n = 0, element = "gold", pitch = 1, all = n) {
  try {
    player.playSound("random.fizz", { volume: 0.4, pitch });
    const d = V.flat(player.getViewDirection()), at = V.add(V.up(player.getHeadLocation(), 0.5), V.scale(d, 1));
    for (let k = 0; k < all; k++) FX.glow(player.dimension, V.add(at, V.scale(V.rotY(d, 90), (k - (all - 1) / 2) * 0.2)), FX.elementOf(element), k < n ? { size: 0.1, life: 0.8 } : { size: 0.08, life: 0.8, color: GREY });
  } catch { /* unloaded */ }
}
/** An old block was put down again to get its slots: gold motes over it, and it opens on the next press. If it still has none (`has`, asked two ticks later)
 *  it breaks and drops, so it can be placed again. */
export function renewed(player, { location: at, dimension }, has = () => true) {
  system.runTimeout(() => {
    try {
      if (!has()) return void dimension.runCommand(`setblock ${at.x} ${at.y} ${at.z} air destroy`);
      if (player.isValid) player.playSound("random.orb", { volume: 0.7, pitch: 1.2 });
      FX.rise(dimension, V.add(at, { x: 0.5, y: 1, z: 0.5 }), FX.elementOf("gold"), { count: 14, radius: 0.5, size: 0.13, life: 0.9 });
    } catch { /* unloaded */ }
  }, 2);
}
