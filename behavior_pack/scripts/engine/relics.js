// Runebound 0.19.0: relics. relicHit: what a named melee weapon adds to a hit (config.js RELICS). useTrinket: the nine
// things you right-click. Any class can use a trinket; it has its own cooldown and costs no class resource.
import { system } from "@minecraft/server";
import { RELICS } from "./config.js";
import { classOf, gainRes, getRes, resMax, unitName, resOf } from "./classes.js";
import { makeCtx } from "./api.js";
import { notify, warn } from "./notify.js";
import { takeHeld } from "./player.js";
import { st } from "./state.js";
import * as V from "./vec.js";

const ctxOf = (player) => makeCtx(player, "other", { cls: classOf(player) });

/** @param {import("@minecraft/server").Player} player */
export function relicHit(player, typeId, mob) {
  const hit = RELICS[typeId]?.hit;
  if (!hit || !mob?.isValid) return;
  const ctx = ctxOf(player).sure();
  if (hit.burn) ctx.burn(mob, hit.burn);
  if (hit.effect) ctx.effect(mob, ...hit.effect);
  if (hit.undead && ctx.isUndead(mob)) { ctx.burst(V.up(mob.location, 1), "gold", { count: 10, speed: 3 }); ctx.hurt(mob, hit.undead, "magic", "gold"); }
}

const hearts = (hp) => `${hp / 2} heart${hp === 2 ? "" : "s"}`, pct = (x) => Math.round(x * 100);
/** Who a trinket may hurt: never your party (party.js). */
const foes = (ctx, at, r) => ctx.mobsNear(at, r);
const COMPASS = ["south", "south-west", "west", "north-west", "north", "north-east", "east", "south-east"];

/** cd: seconds until it works again (the item files show the same number). one: used up. use() returning false = nothing
 *  happened, so there is no cooldown and nothing is used up. The other fields are the trinket's numbers (damage and hurt in
 *  health points, secs in seconds, radius in blocks): use() and the lore text in about() both read them. */
export const TRINKETS = {
  "mcrpg:blood_chalice": { cd: 30, hurt: 4, share: 0.4,
    about: (t) => `trade ${hearts(t.hurt)} for ${pct(t.share)}% of your class bar (mana, rage and so on).`, use(ctx, player) {
    const cls = classOf(player), h = player.getComponent("minecraft:health");
    if (!cls) { warn(player, "§cPick a class first"); return false; }
    if (!h || h.currentValue <= this.hurt + 1) { warn(player, "§cNot enough health"); return false; }
    const max = resMax(player, cls);
    // a Barbarian stops one short: Frenzy starts from damage dealt, not from a drink
    const n = Math.max(0, Math.min(Math.round(max * this.share), Math.floor((cls === "barbarian" ? max - 1 : max) - getRes(player, cls))));
    if (!n) { warn(player, "§7You're already full"); return false; }
    st(player).selfHurtUntil = system.currentTick + 1;
    h.setCurrentValue(h.currentValue - this.hurt);
    gainRes(player, n, cls);
    ctx.burst(V.up(player.location, 1), "fire", { count: 12, speed: 2 }); ctx.sound("random.drink", player.location);
    notify(player, `§c-${hearts(this.hurt)} §7for §f${n} ${unitName(resOf(cls).unit, n)}`);
  } },
  "mcrpg:ember_lantern": { cd: 120, secs: 60, about: (t) => `fire can't hurt you and you see in the dark for ${t.secs} seconds.`, use(ctx, player) {
    ctx.effect(player, "fire_resistance", this.secs * 20); ctx.effect(player, "night_vision", this.secs * 20);
    ctx.swirl(player.location, "fire", { count: 20 }); ctx.sound("mob.blaze.shoot", player.location, { volume: 0.5 });
    notify(player, `§6Fire can't hurt you for ${this.secs} seconds`);
  } },
  "mcrpg:evoker_signet": { cd: 60, secs: 8, about: (t) => `you take 40% less damage for ${t.secs} seconds.`, use(ctx, player) {
    ctx.effect(player, "resistance", this.secs * 20, 1);   // Resistance II: 40% less
    ctx.wave(V.up(player.location, 0.2), "gold", { radius: 1.2, count: 24, speed: 0.5 }); ctx.sound("mob.evocation_illager.cast_spell", player.location);
    notify(player, `§6The signet guards you for ${this.secs} seconds`);
  } },
  "mcrpg:frostheart": { cd: 30, radius: 5, damage: 4, secs: 5,
    about: (t) => `mobs within ${t.radius} blocks take ${hearts(t.damage)} and are slowed for ${t.secs} seconds.`, use(ctx, player) {
    const me = player.location;
    ctx.wave(V.up(me, 0.3), "frost", { radius: 0.5, count: 40, speed: 9, size: 0.2, life: 0.5 }); ctx.elementSound("frost", "cast", me);
    for (const e of foes(ctx, me, this.radius)) ctx.apply(e, { damage: this.damage, slow: [this.secs * 20, 2] }, V.sub(e.location, me), "frost");
  } },
  "mcrpg:raven_feather": { cd: 45, secs: 20, about: (t) => `you fall slowly and run faster for ${t.secs} seconds.`, use(ctx, player) {
    ctx.effect(player, "slow_falling", this.secs * 20); ctx.effect(player, "speed", this.secs * 20, 0);
    ctx.swirl(player.location, "shadow", { count: 16 }); ctx.sound("mob.parrot.fly", player.location);
    notify(player, `§7Light as a feather for ${this.secs} seconds`);
  } },
  "mcrpg:star_compass": { cd: 2, about: () => "shows how far your bed is, and which way.", use(ctx, player) {
    const p = player.getSpawnPoint();
    if (!p) { warn(player, "§7The needle spins. Sleep in a bed first."); return; }
    const dim = p.dimension?.id ?? "minecraft:overworld";
    if (dim !== player.dimension.id) { warn(player, "§7Your bed is in another dimension"); return; }
    const dx = p.x - player.location.x, dz = p.z - player.location.z, d = Math.round(Math.hypot(dx, dz));
    // 0 = south (+z), a quarter turn on = west (-x), as the game counts it
    const k = Math.round((Math.atan2(-dx, dz) / (Math.PI / 4)) + 8) % 8;
    notify(player, d < 3 ? "§bYou are home" : `§bHome: §f${d} blocks ${COMPASS[k]}`, 80);
  } },
  "mcrpg:storm_jar": { cd: 45, damage: 8, jump: 5, more: 2,
    about: (t) => `lightning hits the mob you aim at for ${hearts(t.damage)}, then jumps to ${t.more} more for ${hearts(t.jump)} each.`, use(ctx, player) {
    const aim = ctx.ray(20), e = aim.entity && ctx.isFoe(aim.entity) ? aim.entity : foes(ctx, aim.point, 3)[0];
    if (!e) { warn(player, "§7Aim at a mob"); return false; }
    ctx.streak(ctx.origin, V.up(e.location, 1), "storm", { step: 0.3, size: 0.14 }); ctx.sound("ambient.weather.lightning.impact", e.location, { volume: 0.6, pitch: 1.4 });
    // it jumps by hand: chainFrom() would also pick other players
    const near = foes(ctx, e.location, 6).filter((o) => o.id !== e.id).sort((a, b) => V.dist(a.location, e.location) - V.dist(b.location, e.location)).slice(0, this.more);
    let from = V.up(e.location, 1);
    for (const o of near) { const to = V.up(o.location, 1); ctx.streak(from, to, "storm", { step: 0.3, size: 0.12 }); ctx.apply(o, { damage: this.jump }, ctx.dir, "storm"); from = to; }
    ctx.apply(e, { damage: this.damage }, ctx.dir, "storm");
  } },
  "mcrpg:jack_bomb": { cd: 1, one: true, radius: 3, damage: 8, burn: 3,
    about: (t) => `throw it. Mobs within ${t.radius} blocks take ${hearts(t.damage)} and burn for ${t.burn} seconds. Breaks no blocks.`, use(ctx) {
    ctx.bolt({ element: "fire", speed: 0.9, gravity: 0.04, range: 40, size: 0.3, model: "fire_charge", onHit: (hit) => {
      ctx.burst(hit.point, "fire", { count: 30, speed: 5, size: 0.22, life: 0.6 }); ctx.wave(hit.point, "fire", { radius: 0.5, count: 40, speed: 6 }); ctx.sound("random.explode", hit.point, { volume: 0.8, pitch: 1.1 });
      for (const e of foes(ctx, hit.point, this.radius)) ctx.apply(e, { damage: this.damage, burn: this.burn, knock: 0.8, up: 0.3 }, V.sub(e.location, hit.point), "fire");
    } });
  } },
  "mcrpg:plague_vial": { cd: 1, one: true, radius: 3, secs: 6,
    about: (t) => `throw it. Leaves a poison cloud ${t.radius * 2} blocks wide for ${t.secs} seconds.`, use(ctx) {
    ctx.bolt({ element: "poison", speed: 0.9, gravity: 0.04, range: 40, size: 0.2, onHit: (hit) => {
      ctx.sound("random.glass", hit.point);
      ctx.zone(hit.point, { radius: this.radius, seconds: this.secs, every: 20, element: "poison", hits: { damage: 1, effects: [["poison", 60, 0]] }, look: (c, at) => c.smoke(V.up(at, 0.5), "poison", { which: "trail", radius: 2 }) });
    } });
  } },
};

/** Creative players keep what they throw. */
const creative = (player) => { try { return String(player.getGameMode()).toLowerCase() === "creative"; } catch { return false; } };
/** Right-click with a trinket. Returns true if the item is one (whether or not it was ready). */
export function useTrinket(player, typeId) {
  const t = TRINKETS[typeId];
  if (!t) return false;
  const s = st(player), now = system.currentTick;
  s.trinkets ??= {};
  if (s.trinkets[typeId] > now) {
    const left = Math.ceil((s.trinkets[typeId] - now) / 20);
    if (t.cd > 2) warn(player, `§7Ready in ${left} s`, 30);
    return true;
  }
  let done;
  try { done = t.use(ctxOf(player), player); } catch (e) { console.warn(`[runebound] ${typeId}: ${e}`); return true; }
  if (done === false) return true;
  s.trinkets[typeId] = now + t.cd * 20;
  try { player.startItemCooldown(typeId.replace(":", "_"), t.cd * 20); } catch { /* only the picture */ }
  if (t.one && !creative(player)) takeHeld(player, typeId);
  return true;
}
