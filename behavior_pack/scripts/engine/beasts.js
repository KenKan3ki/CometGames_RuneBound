// 0.48.0 What the six summons with John's models do that their entity files can't say (tools/make_beasts.py makes those):
//   Bog Toad        its tongue pulls in an enemy that's 3 to 8 blocks away, every 4 seconds
//   Storm Raven     its claws carry lightning: a wet mob is Shocked (elements.js)
//   Crystal Beetle  opens its shell every 8 seconds and the monsters around it turn on it; what hits it is hurt by the crystals
//   Ancient Treant  its stomp hits and holds everything within 4 blocks
//   Spirit Dragon   breathes soul fire along a line for 3 seconds, every 5 seconds
//   Sky Manta       carries you for a minute, and never drops you
// Who they may go for, their mode, your party: wants() in helper_hits.js, as for all of them. Every hit grows with your level by itself (hits.js helperMult).
// Looked at once a second (events/loops.js); a timer runs only while one of them is in the middle of something.
import { system, world } from "@minecraft/server";
import { makeCtx } from "./api.js";
import { taunt } from "./classes.js";
import { hitWithElement } from "./elements.js";
import * as FX from "./fx.js";
import { bodyOf, isFriend } from "./helper_aim.js";
import { __test as fights, foeOf, land, wants } from "./helper_hits.js";
import { HELPERS } from "./helper_stats.js";
import { hostile } from "./levels.js";
import { notify } from "./notify.js";
import { mayHit } from "./party.js";
import { isPlayer } from "./player.js";
import { minionHits, minionLeaves, ownerOf, release } from "./summons.js";
import * as V from "./vec.js";

export const TONGUE = { from: 3, to: 8, every: 80 }, FLARE = { radius: 8, every: 160, open: 30 }, SHELL = 2, STOMP = 4;
export const BREATH = { range: 8, wide: 1, every: 100, wait: 10, ticks: 60, pulse: 10 };
export const RIDE = 60;   // seconds
const THORNS = /** @type {import("@minecraft/server").EntityDamageCause} */ ("thorns");
const SETTLE = 60;        // a summon that just came is still busy with its entrance
const state = new Map();  // summon id -> { since, next, rider }
const stateOf = (e) => { let s = state.get(e.id); if (!s) { s = { since: system.currentTick, next: 0 }; state.set(e.id, s); if (state.size > 100) state.delete(state.keys().next().value); } return s; };
const alive = (e) => { try { return e.isValid && (e.getComponent("minecraft:health")?.currentValue ?? 0) > 0; } catch { return false; } };
const boss = (e) => /wither$|ender_dragon|warden|elder_guardian/.test(e?.typeId ?? "");
const tell = (e, event) => { try { e.triggerEvent(event); } catch { /* gone */ } };
const mid = (e) => bodyOf(e).center;

/** The enemies this summon may go for within `range` blocks of it that it can see, nearest first; the one its player fights comes before all. */
function foes(e, range, from = 0) {
  const me = mid(e), first = foeOf(e), out = [];
  let near = []; try { near = e.dimension.getEntities({ location: e.location, maxDistance: range + 3, excludeFamilies: ["inanimate", "mcrpg_minion", "mcrpg_risen"], excludeTypes: ["minecraft:item", "minecraft:xp_orb"] }); } catch { return out; }
  for (const m of near) {
    if (m.id === e.id || isFriend(m, e) || !alive(m) || !wants(e, m)) continue;
    const c = mid(m), d = V.dist(c, me), far = d - bodyOf(m).extent.x;
    if (far > range || d < from) continue;
    const way = V.scale(V.sub(c, me), 1 / Math.max(d, 0.01));
    if (d > 0.5 && e.dimension.getBlockFromRay(me, way, { maxDistance: d, includePassableBlocks: false })) continue;
    out.push({ m, d: m.id === first ? -1 : d });
  }
  return out.sort((a, b) => a.d - b.d).map((x) => x.m);
}

// ---- Bog Toad ----
function tongue(e, s) {
  const m = foes(e, TONGUE.to, TONGUE.from).find((x) => !boss(x) && Math.abs(x.location.y - e.location.y) < 4);
  if (!m) return;
  s.next = system.currentTick + TONGUE.every;
  try { e.lookAt(mid(m)); e.playAnimation("animation.mcrpg.bog_toad.attack", { blendOutTime: 0.1 }); } catch { /* it only looks less good */ }
  FX.sound(e.dimension, "mob.frog.tongue", e.location, { volume: 1, pitch: 0.8 });
  // the tongue of his clip is two and a half blocks long; the rest of the way is drawn
  const draw = (share) => { const a = V.up(e.location, 0.55), d = V.sub(mid(m), a), n = Math.max(2, Math.round(V.len(d) / 0.3)); for (let k = 3; k <= n * share; k++) FX.glow(e.dimension, V.add(a, V.scale(d, k / n)), FX.elementOf("poison"), { color: [0.86, 0.28, 0.36], shape: "twinkle", size: 0.17, life: 0.12 }); };
  for (let t = 6; t <= 16; t++) system.runTimeout(() => { if (alive(e) && m.isValid) try { draw(Math.min(1, (t - 5) / 4)); } catch { /* gone */ } }, t);
  const tug = (k) => { if (!alive(e) || !alive(m)) return; const d = V.sub(e.location, m.location), far = Math.hypot(d.x, d.z); if (far > 2) try { const f = V.scale(V.flat(d), Math.min(2.6, 0.3 + far * 0.2) * k); m.applyKnockback({ x: f.x, z: f.z }, 0.32); } catch { /* can't be pushed */ } };
  system.runTimeout(() => {
    if (!alive(e) || !alive(m) || !wants(e, m)) return;
    land(e, m, { damage: HELPERS[e.typeId].hit });
    FX.sound(e.dimension, "mob.frog.eat", m.location, { volume: 0.8, pitch: 1 });
    FX.burst(e.dimension, mid(m), FX.elementOf("poison"), { count: 8, speed: 2.5, size: 0.12, color: [0.86, 0.28, 0.36] });
    system.runTimeout(() => tug(1), 1); system.runTimeout(() => tug(0.8), 10);
  }, 9);
}

// ---- Crystal Beetle ----
const purple = { color: [0.72, 0.5, 1], shape: "shard" };
function flare(e, s) {
  const list = foes(e, FLARE.radius).filter((m) => !isPlayer(m) && hostile(m));
  if (!list.length) return;
  s.next = system.currentTick + FLARE.every;
  tell(e, "mcrpg:flare_on"); system.runTimeout(() => tell(e, "mcrpg:flare_off"), FLARE.open);
  FX.sound(e.dimension, "chime.amethyst_block", e.location, { volume: 1, pitch: 0.7 });
  system.runTimeout(() => {
    if (!alive(e)) return;
    FX.ring(e.dimension, V.up(e.location, 0.4), FX.elementOf("arcane"), { radius: 0.8, count: 40, speed: FLARE.radius * 2, size: 0.18, life: 0.5, ...purple });
    for (const m of list.slice(0, 10)) {
      if (!alive(m) || !wants(e, m)) continue;
      taunt(m, 160);
      // a mob goes for what hurt it last: that is what turns it round
      try { m.applyDamage(1, { cause: THORNS, damagingEntity: e }); FX.burst(e.dimension, V.up(mid(m), 0.8), FX.elementOf("arcane"), { count: 5, speed: 1.5, size: 0.12, ...purple }); } catch { /* gone */ }
    }
  }, 6);
}
world.afterEvents.entityHurt.subscribe(({ hurtEntity, damageSource }) => {
  const by = damageSource?.damagingEntity;
  if (hurtEntity?.typeId !== "mcrpg:crystal_beetle" || damageSource.cause !== "entityAttack" || !by || isFriend(by, hurtEntity)) return;
  system.run(() => { try {
    if (!hurtEntity.isValid || !alive(by)) return;
    by.applyDamage(SHELL, { cause: THORNS, damagingEntity: hurtEntity });
    FX.shard(hurtEntity.dimension, V.up(hurtEntity.location, 0.9), FX.elementOf("arcane"), { count: 8, speed: 4, size: 0.12, color: purple.color });
    FX.sound(hurtEntity.dimension, "hit.amethyst_block", hurtEntity.location, { volume: 0.8, pitch: 1.2 });
  } catch { /* gone */ } });
});

// ---- Ancient Treant and Storm Raven: when they land a hit ----
minionHits.push((e, mob, damage) => {
  if (e.typeId === "mcrpg:storm_raven") {
    const p = ownerOf(e);
    if (p && alive(mob)) hitWithElement(makeCtx(p, "staff", { cls: "summoner" }), mob, "storm", damage);
    FX.burst(e.dimension, mid(mob), FX.elementOf("storm"), { count: 8, speed: 4, size: 0.12 });
  } else if (e.typeId === "mcrpg:ancient_treant") {
    const s = stateOf(e);
    if (system.currentTick - (s.stomp ?? -99) < 12) return;   // the hits of this same stomp
    s.stomp = system.currentTick;
    const at = V.up(e.location, 0.15);
    FX.ring(e.dimension, at, FX.elementOf("nature"), { radius: 0.8, count: 44, speed: STOMP * 2.4, size: 0.2, life: 0.45 });
    FX.sound(e.dimension, "dig.wood", e.location, { volume: 1, pitch: 0.4 });
    const hold = (m) => { try { m.addEffect("slowness", 40, { amplifier: 6, showParticles: true }); FX.rise(e.dimension, m.location, FX.elementOf("nature"), { count: 8, radius: 0.5, size: 0.14, life: 0.8 }); } catch { /* immune */ } };
    if (alive(mob)) hold(mob);
    for (const m of foes(e, STOMP)) if (m.id !== mob.id && Math.abs(m.location.y - e.location.y) < 2) { land(e, m, { damage: HELPERS[e.typeId].hit }); if (alive(m)) hold(m); }
  }
});

// ---- Spirit Dragon ----
const SOUL = { color: [0.35, 0.95, 0.95] };
function breathe(e, s) {
  let prey = foes(e, BREATH.range)[0];
  if (!prey) return;
  s.next = system.currentTick + BREATH.every;
  tell(e, "mcrpg:breathe_on"); FX.sound(e.dimension, "mob.enderdragon.growl", e.location, { volume: 0.5, pitch: 1.5 });
  let t = 0, dir;
  const stop = () => { system.clearRun(run); tell(e, "mcrpg:breathe_off"); };
  const run = system.runInterval(() => {
    try {
      t += 2;
      if (!alive(e) || t > BREATH.wait + BREATH.ticks) { stop(); return; }
      if (!alive(prey) || !wants(e, prey) || V.dist(mid(prey), mid(e)) > BREATH.range + 4) { prey = foes(e, BREATH.range)[0]; if (!prey) { stop(); return; } }
      const from = V.up(e.location, 1.1); dir = V.norm(V.sub(mid(prey), from));
      try { e.lookAt(mid(prey)); } catch { /* it looks at its enemy by itself too */ }
      if (t <= BREATH.wait) return;
      if (t % 12 === 0) FX.sound(e.dimension, "mob.blaze.shoot", e.location, { volume: 0.5, pitch: 0.7 });
      for (let k = 2.6; k < BREATH.range; k += 0.7) FX.glow(e.dimension, V.add(from, V.add(V.scale(dir, k + Math.random() * 0.5), { x: (Math.random() - 0.5) * k * 0.14, y: (Math.random() - 0.5) * k * 0.14, z: (Math.random() - 0.5) * k * 0.14 })), FX.elementOf("void"), { size: 0.16 + k * 0.03, life: 0.3, shape: "flame", ...SOUL });
      if (t % BREATH.pulse) return;
      for (const m of foes(e, BREATH.range + 1)) {
        const to = V.sub(mid(m), from), along = V.dot(to, dir), side = V.len(V.sub(to, V.scale(dir, along))), b = bodyOf(m).extent;
        if (along > 0 && along <= BREATH.range + b.x && side <= BREATH.wide + Math.max(b.x, b.y * 0.6)) land(e, m, { damage: HELPERS[e.typeId].hit }, "magic");
      }
    } catch { stop(); }
  }, 2);
}

// ---- Sky Manta ----
const LEFT = "mcrpg:left";   // on the manta: seconds it still stays
/** A manta called by a sub stays half as long. */
export const halfRide = (e) => { try { e.setDynamicProperty(LEFT, RIDE / 2); } catch { /* gone */ } };
const slow = (p) => { try { p.addEffect("slow_falling", 60, { showParticles: false }); return true; } catch { return false; } };
const floating = new Set();
/** Slow falling until you land, from any height. (A fixed time ran out on a long way down: John fell to his death, 0.65.1.) */
function soft(p) {
  if (!p?.isValid || floating.has(p.id) || !slow(p)) return;
  const { id } = p; floating.add(id);
  const run = system.runInterval(() => {
    if (p.isValid && !p.isOnGround && !p.isInWater && slow(p)) return;
    floating.delete(id); system.clearRun(run);
  }, 20);
}
const riderOf = (e) => { try { return e.getComponent("minecraft:rideable")?.getRiders()?.find(isPlayer); } catch { return undefined; } };
function carry(e, s, owner) {
  let left = RIDE; try { left = Number(e.getDynamicProperty(LEFT) ?? RIDE) - 1; e.setDynamicProperty(LEFT, left); } catch { return; }
  let rider = riderOf(e);
  if (rider && rider.id !== owner.id && mayHit(owner, rider)) { try { e.getComponent("minecraft:rideable").ejectRider(rider); soft(rider); } catch { /* gone */ } rider = undefined; }   // no rival flies off on it
  if (rider && s.rider?.id !== rider.id) notify(rider, "§bLook where you want to fly. §7Jump takes you up.");
  if (!rider && s.rider) soft(s.rider);   // you got off in the air
  s.rider = rider;
  if (rider) slow(rider);   // so the second before we see that you got off is soft too
  if (left === 10 && rider) notify(rider, "§bYour Sky Manta leaves in 10 seconds");
  if (left > 0) return;
  soft(rider);
  if (rider && !rider.isOnGround) notify(rider, "§bYour Sky Manta is gone. §7You float down."); else notify(owner, "§7Your Sky Manta flies off");
  release(owner, e.id);
}
/** Your manta is gone (sent away, or it died) while you were on it. */
const dropped = (id) => { const s = state.get(id); if (s?.rider) { soft(s.rider); s.rider = undefined; } };
world.afterEvents.entityDie.subscribe(({ deadEntity }) => { if (deadEntity?.typeId === "mcrpg:sky_manta") dropped(deadEntity.id); });

const DO = { "mcrpg:bog_toad": tongue, "mcrpg:crystal_beetle": flare, "mcrpg:spirit_dragon": breathe, "mcrpg:sky_manta": carry };
/** Every second: the player's living summons (their entities). */
export function tickBeasts(player, list) {
  if (fights.rest) return;   // tests of single skills
  for (const e of list) {
    const act = DO[e.typeId];
    if (!act) continue;
    const s = stateOf(e), now = system.currentTick;
    if (act === carry) { carry(e, s, player); continue; }
    if (now - s.since < SETTLE || now < s.next) continue;
    try { act(e, s); } catch { /* unloaded */ }
  }
}
// a manta that is sent away sets its rider down
minionLeaves.push((e) => { if (e?.typeId === "mcrpg:sky_manta") { const p = riderOf(e); if (p) soft(p); dropped(e.id); } });
export const __test = { state };
