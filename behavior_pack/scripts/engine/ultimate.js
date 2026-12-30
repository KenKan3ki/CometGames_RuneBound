// SpellBook 0.13.0: ultimates.
// Every spell has a home tool. Hitting mobs with spells fills an ultimate meter (shown as a gold glow
// rising over the spell slot by the hotbar). When the meter is full, casting a spell with its home
// tool fires its ultimate instead: free, at double damage, and much bigger. The meter then empties.
import { system } from "@minecraft/server";
import { notify } from "./notify.js";
import { st } from "./state.js";
import * as V from "./vec.js";

export const ULT_MAX = 100;
/** Meter gained per spell hit: a flat amount plus half the health it took off. A kill adds more. */
export const ULT_PER_HIT = 1, ULT_PER_KILL = 5;
/** Share of the health a hit took off that goes into the meter (a 4-health hit adds 1 + 2 = 3). */
export const ULT_PER_DAMAGE = 0.5;

/** 0.17.1: ultimates are switched off for now (John: not thought out enough yet). Set to true to bring them back. */
export const ULT_ON = false;

/** Home tool and ultimate style for each spell (n: how many copies for "rain"). */
const ULT_TABLE = {
  acid_splash: { home: "pickaxe", mode: "ring" },
  arcane_barrage: { home: "wand", mode: "volley" },
  arcane_shield: { home: "wand", mode: "boost" },
  blink: { home: "sword", mode: "repeat" },
  blizzard: { home: "wand", mode: "rain", n: 3 },
  chain_lightning: { home: "wand", mode: "volley" },
  earth_spike: { home: "axe", mode: "ring" },
  earthsplitter: { home: "axe", mode: "ring" },
  fireball: { home: "wand", mode: "volley" },
  firebolt: { home: "wand", mode: "volley" },
  frost_nova: { home: "wand", mode: "waves" },
  gravity_well: { home: "axe", mode: "rain", n: 3 },
  gust: { home: "sword", mode: "repeat" },
  heal: { home: "axe", mode: "repeat" },
  holy_light: { home: "sword", mode: "repeat" },
  ice_lance: { home: "pickaxe", mode: "ring" },
  leap: { home: "axe", mode: "boost" },
  levitate: { home: "wand", mode: "rain", n: 5 },
  life_drain: { home: "wand", mode: "volley" },
  lightning_bolt: { home: "wand", mode: "volley" },
  magic_missile: { home: "wand", mode: "volley" },
  meteor: { home: "wand", mode: "rain", n: 5 },
  poison_cloud: { home: "axe", mode: "rain", n: 3 },
  quake: { home: "axe", mode: "waves" },
  radiant_beam: { home: "pickaxe", mode: "ring" },
  regrowth: { home: "axe", mode: "boost" },
  sanctuary: { home: "sword", mode: "boost" },
  shadow_bolt: { home: "wand", mode: "volley" },
  smite: { home: "wand", mode: "rain", n: 5 },
  spirit_blades: { home: "sword", mode: "boost" },
  stone_skin: { home: "axe", mode: "boost" },
  thorn_volley: { home: "pickaxe", mode: "ring" },
  thunderwave: { home: "sword", mode: "waves" },
  tidal_wave: { home: "axe", mode: "waves" },
  tornado: { home: "wand", mode: "rain", n: 3 },
  vanish: { home: "sword", mode: "boost" },
  vein_breaker: { home: "pickaxe", mode: "repeat" },
  vine_grasp: { home: "axe", mode: "ring" },
  void_rift: { home: "wand", mode: "rain", n: 3 },
  water_jet: { home: "pickaxe", mode: "ring" },
  whirlwind: { home: "sword", mode: "waves" },
  wind_walk: { home: "wand", mode: "boost" },
  // recall has no ultimate
};
export const ULTIMATES = ULT_ON ? ULT_TABLE : {};


/** What each style does, for the book. */
export function ultimateText(u) {
  return {
    volley: "3 volleys of 3, curving toward mobs.",
    repeat: "cast 3 times in a row.",
    rain: `${u.n ?? 5} at once, spread across where you aim.`,
    ring: "8 at once, in every direction around you.",
    waves: "3 waves, each one bigger than the last.",
    boost: "one huge cast twice as wide, plus Resistance II, Regeneration II and Strength I for 20s.",
  }[u.mode];
}

/** The meter (always 0 while ultimates are off) and whether it's full. */
export const ultCharge = (player) => (ULT_ON ? st(player).ult ?? 0 : 0);
export const ultReady = (player) => ultCharge(player) >= ULT_MAX;

/** Add to the meter (not while an ultimate is running). Tells the player once when it fills. */
export function addUlt(player, n) {
  if (!ULT_ON) return;
  const s = st(player);
  if ((s.ult ?? 0) >= ULT_MAX || !(n > 0)) return;
  s.ult = Math.min(ULT_MAX, (s.ult ?? 0) + n);
  if (s.ult >= ULT_MAX) {
    notify(player, "§6Ultimate ready!§r Cast a spell with its home tool (★ in the Grimoire).", 80);
    try { player.playSound("random.levelup", { pitch: 1.6, volume: 0.7 }); } catch { /* ignore */ }
  }
}

/** Fire `variant` as an ultimate. Returns what its first copy hit (for On Hit and the like). */
export function castUltimate(def, u, variant, base) {
  const player = base.player;
  const go = (c) => { try { return variant.cast(c); } catch (e) { console.warn(`[spellbook] ultimate ${def.id}: ${e}`); } };
  const later = (t, fn) => (t ? system.runTimeout(() => { if (player.isValid) fn(); }, t) : fn());
  const reaim = () => (base.fromImpact || !player.isValid ? base
    : base.with({ dim: player.dimension, origin: player.getHeadLocation(), dir: player.getViewDirection(), center: player.location }));
  const turn = (c, a) => (a ? c.with({ dir: V.rotY(c.dir, a) }) : c);

  st(player).ult = 0;
  base.wave(V.up(base.center, 0.2), "gold", { radius: 0.4, count: 70, speed: 9, size: 0.2, life: 0.6 });
  base.burst(V.up(base.center, 1.2), "gold", { count: 40, speed: 5, size: 0.18, life: 0.6 });
  base.sound("random.totem", base.center, { volume: 0.5, pitch: 1.3 });
  base.shake(0.3, 0.6);
  notify(player, `§6§lULTIMATE§r§6 · ${def.name}`, 50);

  let first;
  switch (u.mode) {
    case "volley":
      for (let w = 0; w < 3; w++) later(w * 6, () => { const c = reaim(); for (const a of [-12, 0, 12]) { const r = go(turn(c, a)); if (w === 0 && a === 0) first = r; } });
      break;
    case "repeat":
      for (let w = 0; w < 3; w++) later(w * 8, () => { const r = go(reaim()); if (w === 0) first = r; });
      break;
    case "rain": {
      const n = u.n ?? 5, step = n > 3 ? 12 : 18;
      for (let i = 0; i < n; i++) {
        const a = -step * (n - 1) / 2 + step * i;
        later(i * 3, () => { const r = go(turn(base, a)); if (i === 0) first = r; });
      }
      break;
    }
    case "ring": {
      const flat = V.norm(V.flat(base.dir));
      for (let i = 0; i < 8; i++) later(i ? 1 : 0, () => { const r = go(base.with({ dir: V.rotY(flat, i * 45) })); if (i === 0) first = r; });
      break;
    }
    case "waves":
      for (let w = 0; w < 3; w++) later(w * 8, () => { const r = go(reaim().with({ areaMult: (base.areaMult ?? 1) * (1 + 0.5 * w) })); if (w === 0) first = r; });
      break;
    default: { // boost
      first = go(base.with({ areaMult: (base.areaMult ?? 1) * 2 }));
      for (const [name, lvl] of [["resistance", 1], ["regeneration", 1], ["strength", 0]]) base.effect(player, name, 400, lvl);
    }
  }
  return first;
}
