// Runebound phase 4: imbue seals. One element per seal (Fire, Frost, Storm, Water, Wind, Venom, Bramble), set into a class weapon at
// the Arcane Table like other seals, one per item. Look up (60 degrees or more) and right-click (crouching or not):
// for 10 seconds every hit you land carries that element and its mark (elements.js), skills without an element of
// their own included (a Whirlwind becomes a fire tornado). What a hit does is in each seal's file (onImbueHit, seal_hooks.js). In the lore the seal pulls mana from the air: it empties
// when used and refills on its own in 60 seconds, three times faster near amethyst. No cooldown rule is needed.
//
// Charge is saved on the player per piece of gear (mcrpg:imbue = { gearId: { c, t } }, t in world ticks), so a
// sword in a chest keeps refilling.
import { system, world } from "@minecraft/server";
import { get } from "./registry.js";
import { gearAt } from "./gear.js";
import { notify, warn } from "./notify.js";
import { st } from "./state.js";
import * as FX from "./fx.js";

export const IMBUE_TICKS = 200;                 // 10 seconds of imbued hits
export const REFILL_TICKS = 1200;               // empty to full in 60 seconds...
export const AMETHYST_MULT = 3;                 // ...or 20 seconds near amethyst
const KEY = "mcrpg:imbue";
const AMETHYST = /^minecraft:(amethyst_block|budding_amethyst|amethyst_cluster|large_amethyst_bud|medium_amethyst_bud|small_amethyst_bud)$/;

const nowAbs = () => { try { return world.getAbsoluteTime(); } catch { return system.currentTick; } };
const load = (p) => { try { return JSON.parse(String(p.getDynamicProperty(KEY) ?? "{}")) ?? {}; } catch { return {}; } };
const save = (p, d) => { try { p.setDynamicProperty(KEY, JSON.stringify(d)); } catch { /* ignore */ } };

/** The imbue seal on a piece of gear (its seal id), if any. */
export const imbueSealOf = (data) => data?.seals?.find((id) => id && get(id)?.imbue);

/** A piece's charge, 0 to 100, with the steady refill since it was last saved. */
export function chargeOf(player, gearId) {
  const d = load(player)[gearId];
  if (!d) return 100;   // a seal that was never used starts full
  return Math.min(100, d.c + (100 * Math.max(0, nowAbs() - d.t)) / REFILL_TICKS);
}
function setCharge(player, gearId, c) {
  const d = load(player);
  d[gearId] = { c: Math.max(0, Math.min(100, c)), t: nowAbs() };
  const keys = Object.keys(d); if (keys.length > 40) delete d[keys[0]];
  save(player, d);
}

/** The imbue seal working right now: { el: its element, seal: its id, until }, or undefined. */
export function activeImbue(player) {
  const a = st(player).imbue;
  return a && a.until > system.currentTick ? a : undefined;
}
/** The element the player's hand carries right now, or undefined. */
export const imbuedElement = (player) => activeImbue(player)?.el;

/** Look up + right-click with a class weapon: use its imbue seal if it's full. */
export function tryImbue(player) {
  const g = gearAt(player, "hand");
  if (!g) return false;
  const id = imbueSealOf(g.data);
  if (!id) { warn(player, "§7Looking up + right-click uses an imbue seal. This item has none.", 40); return true; }
  const def = get(id), gid = g.id ?? g.stack.typeId, c = chargeOf(player, gid);
  if (imbuedElement(player)) { warn(player, `§7${def.name} is already active.`, 30); return true; }
  if (c < 100) { warn(player, `§7${def.name}: ${Math.floor(c)}% full. It refills from the air, faster near amethyst.`, 50); return true; }
  setCharge(player, gid, 0);
  st(player).imbue = { el: def.imbue, until: system.currentTick + IMBUE_TICKS, seal: id };
  st(player).imbueReadySaid = false;
  notify(player, `§6${def.name}:§r your hits carry ${def.carries ?? def.imbue} for 10 seconds.`, 60);
  try {
    const el = FX.elementOf(def.imbue), at = { ...player.location, y: player.location.y + 1 };
    FX.ring(player.dimension, at, el, { radius: 0.4, count: 30, speed: 4, size: 0.18, life: 0.6 });
    FX.burst(player.dimension, at, el, { count: 20, speed: 3, size: 0.16, life: 0.6 });
    player.playSound("random.orb", { pitch: 0.7 });
  } catch { /* unloaded */ }
  return true;
}

/** Every second (events/loops.js): near amethyst the held seal refills faster; say once when it's full again. */
export function tickImbue(player) {
  const g = gearAt(player, "hand"), id = g && imbueSealOf(g.data);
  if (!id) return;
  const s = st(player), gid = g.id ?? g.stack.typeId;
  let c = chargeOf(player, gid);
  if (c < 100 && nearAmethyst(player, s)) { c += (100 * 20 * (AMETHYST_MULT - 1)) / REFILL_TICKS; setCharge(player, gid, c); }
  if (c >= 100 && !s.imbueReadySaid && load(player)[gid]) { s.imbueReadySaid = true; notify(player, `§6${get(id).name} is full.§7 Look up + right-click to use it.`, 50); }
  if (c < 100) s.imbueReadySaid = false;
}

/** Amethyst nearby? Looks at 294 blocks, so only every 5 seconds, and only while a seal is filling up. */
function nearAmethyst(player, s) {
  const now = system.currentTick;
  if (now - (s.amethystAt ?? -999) >= 100) { s.amethystAt = now; s.nearAmethyst = scanAmethyst(player); }
  return s.nearAmethyst;
}

/** Any amethyst within 3 blocks? */
function scanAmethyst(player) {
  const l = player.location, dim = player.dimension;
  for (let x = -3; x <= 3; x++) for (let y = -2; y <= 3; y++) for (let z = -3; z <= 3; z++) {
    try { if (AMETHYST.test(dim.getBlock({ x: Math.floor(l.x) + x, y: Math.floor(l.y) + y, z: Math.floor(l.z) + z })?.typeId ?? "")) return true; } catch { /* unloaded */ }
  }
  return false;
}

/** While imbued: a few motes of the element around the player (events/loops.js, every 5 ticks). */
export function imbueGlow(player) {
  const el = imbuedElement(player);
  if (!el) return;
  try {
    const l = player.location, d = player.getViewDirection();
    FX.glow(player.dimension, { x: l.x + d.x * 0.6 - d.z * 0.35, y: l.y + 1.1, z: l.z + d.z * 0.6 + d.x * 0.35 }, FX.elementOf(el), { size: 0.12, life: 0.4 });
  } catch { /* ignore */ }
}
