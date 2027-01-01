// Imbue seals. One element per seal (Fire, Frost, Storm, Water, Wind, Venom, Bramble, Stone, Dawn, Dusk, Rift; Prism changes at every hit), set into a class weapon at the Arcane Table
// like other seals, one per item. Look up (60 degrees or more) and right-click (crouching or not), and for 20 seconds your hits carry
// that element and its mark (elements.js), skills without an element of their own included (a Whirlwind becomes a fire tornado).
//
// 0.60.0 (John, Dec 30: "The imbued seals feel underwhelming"), numbers in each seal's file (`hit` and `burst`):
//   every hit       more damage and what the element does (imbueHit)
//   every 4th hit   a burst (setOff): an explosion, a freeze, lightning that jumps...
//   a kill          2 seconds more, up to 30 in all (imbueKill)
//   the end         one last burst around you, twice as strong (tickEnd)
//   a swing         leaves a trail of the element (imbueTrail)
// Swings, arrows, skills and the hits of your summons, risen and pets all come here, and count once every half second like the hits of
// a Strike scroll (HIT_GAP). So a wand gets as much out of a seal as a sword, and pressing faster gives nothing more.
//
// It empties when you use it. Once it's over it refills on its own in 60 seconds, three times faster near amethyst, and every hit on an
// enemy takes a second off that. Charge is saved on the player per piece of gear (mcrpg:imbue = { gearId: { c, t } }, t in world
// ticks: when the refill starts), so a sword in a chest keeps refilling.
import { system, world } from "@minecraft/server";
import { attempt } from "./attempt.js";
import { HIT_GAP } from "./charge.js";
import { levelOf } from "./classes.js";
import { get } from "./registry.js";
import { gearAt } from "./gear.js";
import { MAX_LEVEL, hostile } from "./levels.js";
import { sealProduct } from "./mana.js";
import { steers } from "./helm.js";
import { notify } from "./notify.js";
import { fizz, refuse } from "./refuse.js";
import { isPlayer } from "./player.js";
import { st } from "./state.js";
import * as FX from "./fx.js";
import { inFront, shatter } from "./fx_rune.js";
import * as V from "./vec.js";

export const IMBUE_TICKS = 400;                 // 20 seconds of imbued hits...
export const KILL_TICKS = 40;                   // ...2 more for each kill...
export const IMBUE_MOST = 600;                  // ...and 30 at most
export const BURST_EVERY = 4;
/** How much harder a hit and a burst are at level 50 than at level 1. Enemies have 2.6 times the health there (levels.js growMob). */
export const HIT_GROWTH = 1.5, BURST_GROWTH = 2.5;
/** The last burst: how many times a normal one's damage, and its radius. */
export const LAST = { damage: 2, radius: 1.5 };
export const REFILL_TICKS = 1200;               // empty to full in 60 seconds...
export const AMETHYST_MULT = 3;                 // ...or 20 seconds near amethyst
export const HIT_REFILL = 20;                   // a hit while it's off: a second less to wait
const KEY = "mcrpg:imbue";
const AMETHYST = /^minecraft:(amethyst_block|budding_amethyst|amethyst_cluster|large_amethyst_bud|medium_amethyst_bud|small_amethyst_bud)$/;

const nowAbs = () => { try { return world.getAbsoluteTime(); } catch { return system.currentTick; } };
const load = (p) => { try { return JSON.parse(String(p.getDynamicProperty(KEY) ?? "{}")) ?? {}; } catch { return {}; } };
const save = (p, d) => { try { p.setDynamicProperty(KEY, JSON.stringify(d)); } catch { /* ignore */ } };

/** The imbue seal on a piece of gear (its seal id), if any. */
export const imbueSealOf = (data) => data?.seals?.find((id) => id && get(id)?.imbue);

/** How much faster the other seals on a weapon refill its imbue seal (Wellspring). */
export const refillOf = (data) => sealProduct(data.seals, "refillMult");

/** A piece's charge, 0 to 100, with the steady refill since it was last saved. fill: refillOf(its data). */
export function chargeOf(player, gearId, fill = 1) {
  const d = load(player)[gearId];
  if (!d || d.t > nowAbs() + 2 * IMBUE_MOST) return 100;   // never used, or the world's clock was set back (it would stay empty until the clock caught up)
  return Math.min(100, d.c + (100 * fill * Math.max(0, nowAbs() - d.t)) / REFILL_TICKS);
}
/** `ahead`: the refill only starts that many ticks from now. */
function setCharge(player, gearId, c, ahead = 0) {
  const d = load(player);
  d[gearId] = { c: Math.max(0, Math.min(100, c)), t: nowAbs() + ahead };
  const keys = Object.keys(d); if (keys.length > 40) delete d[keys[0]];
  save(player, d);
}

/** The imbue seal on the item in hand, unless the item is bound to someone else: { def, gid: the item's id, fill: how fast it refills, more: ticks it lasts longer }. */
function heldSeal(player) {
  const g = gearAt(player, "hand"), id = g && (!g.data.owner || g.data.owner === player.id) && imbueSealOf(g.data);
  return id ? { def: get(id), gid: g.id ?? g.stack.typeId, fill: refillOf(g.data), more: g.data.seals.reduce((n, x) => n + (get(x)?.imbueTicks ?? 0), 0) } : undefined;
}

/** The imbue seal working right now: { el: its element, seal: its id, as: the seal whose hit and burst it has (Prism: another at each hit), gid, from, until, most: how long in all, n: hits so far, struck: the mobs you hit }, or undefined. */
export function activeImbue(player) {
  const a = st(player).imbue;
  return a && a.until > system.currentTick ? a : undefined;
}
/** The element the player's hand carries right now, or undefined. */
export const imbuedElement = (player) => activeImbue(player)?.el;

/** The next of the seals a Prism mixes: never the same twice in a row. */
const another = (mix, last) => { const l = mix.filter((id) => id !== last); return l[Math.floor(Math.random() * l.length)]; };

/** Look up + right-click with a class weapon: use its imbue seal if it's full. If it isn't, a fizz and one mote for each fifth that's filled.
 *  quiet: a bow or crossbow, which people also draw to shoot straight up: nothing happens unless the seal is full. */
export function tryImbue(player, quiet = false) {
  const h = heldSeal(player), now = system.currentTick;
  if (activeImbue(player)) return true;
  if (steers(player)) { if (!quiet) refuse(player); return true; }
  const c = h ? chargeOf(player, h.gid, h.fill) : 0;
  if (c < 100) { if (!quiet) fizz(player, h ? Math.floor(c / 20) : 0, h?.def.imbue, 0.8 + c / 100); return true; }
  const { def, gid, more } = h, ticks = IMBUE_TICKS + more, as = def.mix ? another(def.mix) : def.id;
  setCharge(player, gid, 0, ticks);
  st(player).imbue = { el: get(as).imbue, seal: def.id, as, gid, from: now, until: now + ticks, most: IMBUE_MOST + more, n: 0, struck: new Set() };
  st(player).imbueReadySaid = false;
  notify(player, `§6${def.name}:§r your hits carry ${def.carries ?? def.imbue} for ${ticks / 20} seconds.`, 60);
  try {
    const el = FX.elementOf(get(as).imbue), at = { ...player.location, y: player.location.y + 1 };
    FX.ring(player.dimension, at, el, { radius: 0.4, count: 30, speed: 4, size: 0.18, life: 0.6 });
    FX.burst(player.dimension, at, el, { count: 20, speed: 3, size: 0.16, life: 0.6 });
    player.playSound("random.orb", { pitch: 0.7 });
    FX.sound(player.dimension, el.cast, at, { volume: 0.8 });
  } catch { /* unloaded */ }
  return true;
}

/** Every second (events/loops.js): near amethyst the held seal refills faster; say once when it's full again. */
export function tickImbue(player) {
  const h = heldSeal(player), s = st(player);
  if (!h || activeImbue(player)?.gid === h.gid) return;
  let c = chargeOf(player, h.gid, h.fill);
  if (c < 100 && nearAmethyst(player, s)) { c += (100 * 20 * h.fill * (AMETHYST_MULT - 1)) / REFILL_TICKS; setCharge(player, h.gid, c); }
  if (c >= 100 && !s.imbueReadySaid && load(player)[h.gid]) { s.imbueReadySaid = true; notify(player, `§6${h.def.name} is full.§7 Look up + right-click to use it.`, 50); }
  if (c < 100) s.imbueReadySaid = false;
}

// ---------------------------------------------------------------- hits, bursts, kills and the end
const enemy = (e) => isPlayer(e) || hostile(e);
/** 1 at level 1, `most` at level 50, and on from there. */
export const grown = (level, most) => 1 + ((most - 1) * (Math.min(MAX_LEVEL, level) - 1)) / 49;

/** This player, or a summon, risen or pet of theirs, hit `mob`: with a weapon, an arrow or a skill. `make` makes a ctx with no trigger, so what goes
 *  off here isn't counted as a hit again. While the seal is off, it refills. */
export function imbueHit(player, mob, make) {
  const s = st(player), now = system.currentTick, a = activeImbue(player);
  if (!mob?.isValid || now - (s.imbueHitAt ?? -99) < HIT_GAP) return;
  if (!a) {
    if (!s.seals.some((id) => get(id)?.imbue) || !enemy(mob)) return;
    s.imbueHitAt = now;
    const h = heldSeal(player), c = h ? chargeOf(player, h.gid, h.fill) : 100;
    if (c < 100) setCharge(player, h.gid, c + (100 * HIT_REFILL) / REFILL_TICKS);
    return;
  }
  const ctx = make(), { hit, onImbueHit } = get(a.as ?? a.seal), { mix } = get(a.seal);
  if (!ctx.isFoe(mob)) return;
  s.imbueHitAt = now;
  (a.struck ??= new Set()).add(mob.id);
  a.n = (a.n ?? 0) + 1;
  const at = { ...mob.location };
  ctx.apply(mob, { ...hit, damage: hit.damage * grown(levelOf(player), HIT_GROWTH) }, ctx.dir, a.el);
  if (mob.isValid) attempt("imbue hit", () => onImbueHit?.(ctx, mob, (r) => foesNear(ctx, a, at, r, mob.id)));
  if (a.n % BURST_EVERY) ctx.burst(V.up(at, 1), a.el, { count: 3 + 3 * (a.n % BURST_EVERY), speed: 3, size: 0.13, life: 0.35 });   // more sparks the closer the burst is
  else setOff(ctx, a, at, mob.id);
  if (mix) { a.as = another(mix, a.as); a.el = get(a.as).imbue; }
}

/** Who a burst may reach, nearest first: the mob you hit, hostile mobs, players outside your party, and anything else you hit since you used the seal. */
const foesNear = (ctx, a, at, r, hitId) => ctx.mobsNear(at, r).filter((e) => e.id === hitId || enemy(e) || a.struck?.has(e.id)).sort((x, y) => V.dist(x.location, at) - V.dist(y.location, at));

/** A burst at `at`, on foesNear(): never a villager who only stood there. `last`: the end of the seal, around you. Other players don't grow like mobs do, so they take what a burst does at level 1. */
function setOff(ctx, a, at, hitId, last = false) {
  const { burst } = get(a.as ?? a.seal), sub = ctx.ticking(), more = grown(levelOf(ctx.player), BURST_GROWTH) * (last ? LAST.damage : 1), r = burst.radius * (last ? LAST.radius : 1);
  const foes = () => foesNear(sub, a, at, r, hitId).slice(0, burst.most ?? 24);
  const hits = { ...burst.hits, damage: burst.damage * more, vs: (e, c) => (isPlayer(e) ? 1 / more : 1) * (burst.hits?.vs?.(e, c) ?? 1) };
  const strike = (mobs) => { for (const e of mobs) if (e.isValid) sub.apply(e, hits, V.sub(e.location, ctx.player.location), a.el); };
  // mid: where the sparks fly from. Around yourself that's at your feet, so it never fills the screen in first person
  const mobs = foes(), o = { at, mid: V.up(at, last ? 0.2 : 0.9), r, mobs, foes, strike };
  attempt("imbue burst look", () => burst.look(sub, o));
  if (last) {
    sub.wave(o.mid, a.el, { radius: 0.6, count: 48, speed: r / 0.5, size: 0.24, life: 0.5, which: "core" });
    sub.later(4, () => sub.wave(o.mid, a.el, { radius: 0.6, count: 48, speed: r / 0.5, size: 0.2, life: 0.5 }));
    sub.sound("random.explode", at, { volume: 0.7, pitch: 0.7 });
  }
  sub.shake(last ? 0.2 : 0.08, 0.15);
  strike(mobs);
  attempt("imbue burst", () => burst.then?.(sub, o));
}

/** A kill by this player, or a summon, risen or pet of theirs (events/life.js): the seal lasts longer. */
export function imbueKill(player, dead) {
  const a = activeImbue(player), now = system.currentTick;
  if (!a || !hostile(dead)) return;
  const until = Math.min(a.until + KILL_TICKS, (a.from ?? now) + (a.most ?? IMBUE_MOST));
  if (until <= a.until) return;
  a.until = until;
  setCharge(player, a.gid, 0, until - now);
  try {
    player.playSound("random.orb", { volume: 0.5, pitch: 1.5 });
    FX.rise(player.dimension, V.up(player.location, 0.3), FX.elementOf(a.el), { count: 10, radius: 0.6, size: 0.13, life: 0.6 });
  } catch { /* unloaded */ }
}

/** Every tick (events/loops.js): when the time runs out, one last burst goes off around the player. */
export function tickEnd(player, make) {
  const s = st(player), a = s.imbue;
  if (!a || a.until > system.currentTick) return;
  s.imbue = undefined;
  if (!(player.getComponent("minecraft:health")?.currentValue > 0)) return;
  attempt("seal breaks", () => shatter(player.dimension, inFront(player), { color: a.el, size: 0.6, face: player.getViewDirection() }));
  attempt("last burst", () => setOff(make(), a, { ...player.location }, undefined, true));
}

/** The player swings: an arc of the element in front of them, low enough to leave the crosshair free. Only particles: the swing itself isn't touched. */
export function imbueTrail(player, make) {
  const a = activeImbue(player), s = st(player), now = system.currentTick;
  if (!a || now - (s.trailAt ?? -99) < 4) return;
  s.trailAt = now;
  make().slash(a.el, "trail", 2.8);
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

/** While imbued: a few motes of the element around the player (events/loops.js, every 3 ticks). */
export function imbueGlow(player) {
  const el = imbuedElement(player);
  if (!el) return;
  try {
    const l = player.location, d = player.getViewDirection();
    FX.glow(player.dimension, { x: l.x + d.x * 0.6 - d.z * 0.35, y: l.y + 1.1, z: l.z + d.z * 0.6 + d.x * 0.35 }, FX.elementOf(el), { size: 0.12, life: 0.4 });
  } catch { /* ignore */ }
}
