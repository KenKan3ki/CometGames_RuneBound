// Runebound 0.19.0: relics. relicHit: what a named melee weapon adds to a hit (config.js RELICS). useTrinket: the
// things you right-click. Any class can use a trinket; it costs no class resource, but its own cooldown or (0.49.0) its own charges.
import { system, world } from "@minecraft/server";
import { chargesOf, mobDied, secondsLeft, SOURCES, spend, tickCharges } from "./charges.js";
import { isHelper, LOW_HEALTH, RELICS } from "./config.js";
import { classOf, gainRes, getRes, resMax, unitName, resOf } from "./classes.js";
import { makeCtx } from "./api.js";
import * as FX from "./fx.js";
import { hostile } from "./levels.js";
import { notify, warn } from "./notify.js";
import { isPlayer, takeHeld } from "./player.js";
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
 *  health points, secs in seconds, radius in blocks): use() and the lore text in about() both read them.
 *  0.49.0, charges in place of cd: charges = how many it holds, mana = where they come back fast (charges.js SOURCES), refill = seconds
 *  for one there (4 times that anywhere else). passive: it works by itself while you carry it. */
export const TRINKETS = {
  "mcrpg:blood_chalice": { name: "Blood Chalice", mana: "life", charges: 3, refill: 40, hurt: 4, share: 0.4,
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
  "mcrpg:ember_lantern": { name: "Ember Lantern", mana: "heat", charges: 2, refill: 40, secs: 60, about: (t) => `fire can't hurt you and you see in the dark for ${t.secs} seconds.`, use(ctx, player) {
    ctx.effect(player, "fire_resistance", this.secs * 20); ctx.effect(player, "night_vision", this.secs * 20);
    ctx.swirl(player.location, "fire", { count: 20 }); ctx.sound("mob.blaze.shoot", player.location, { volume: 0.5 });
    notify(player, `§6Fire can't hurt you for ${this.secs} seconds`);
  } },
  "mcrpg:evoker_signet": { name: "Archevoker's Signet", mana: "crystal", charges: 2, refill: 40, secs: 8, about: (t) => `you take 40% less damage for ${t.secs} seconds.`, use(ctx, player) {
    ctx.effect(player, "resistance", this.secs * 20, 1);   // Resistance II: 40% less
    ctx.wave(V.up(player.location, 0.2), "gold", { radius: 1.2, count: 24, speed: 0.5 }); ctx.sound("mob.evocation_illager.cast_spell", player.location);
    notify(player, `§6The signet guards you for ${this.secs} seconds`);
  } },
  "mcrpg:frostheart": { name: "Frostheart", mana: "cold", charges: 2, refill: 20, radius: 5, damage: 4, secs: 5,
    about: (t) => `mobs within ${t.radius} blocks take ${hearts(t.damage)} and are slowed for ${t.secs} seconds.`, use(ctx, player) {
    const me = player.location;
    ctx.wave(V.up(me, 0.3), "frost", { radius: 0.5, count: 40, speed: 9, size: 0.2, life: 0.5 }); ctx.elementSound("frost", "cast", me);
    for (const e of foes(ctx, me, this.radius)) ctx.apply(e, { damage: this.damage, slow: [this.secs * 20, 2] }, V.sub(e.location, me), "frost");
  } },
  "mcrpg:raven_feather": { name: "Raven Feather", mana: "sky", charges: 4, refill: 20, secs: 20, about: (t) => `you fall slowly and run faster for ${t.secs} seconds.`, use(ctx, player) {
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
  "mcrpg:storm_jar": { name: "Storm Jar", mana: "storm", charges: 6, refill: 20, damage: 8, jump: 5, more: 2,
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
  // ---------------------------------------------------------------- 0.49.0
  "mcrpg:tide_pearl": { name: "Tide Pearl", mana: "water", charges: 2, refill: 40, secs: 60, about: (t) => `breathe and see under water for ${t.secs} seconds.`, use(ctx, player) {
    let left = 0; try { left = player.getEffect("conduit_power")?.duration ?? 0; } catch { /* none */ }
    if (left > 200) { warn(player, `§7It still works for ${Math.round(left / 20)} s`); return false; }
    ctx.effect(player, "conduit_power", this.secs * 20);
    ctx.swirl(player.location, "water", { count: 24 }); ctx.sound("random.splash", player.location, { volume: 0.6 });
  } },
  "mcrpg:magpie_hook": { name: "Magpie Hook", mana: "metal", charges: 2, refill: 20, radius: 10, about: (t) => `items on the ground within ${t.radius} blocks fly to you.`, use(ctx, player) {
    let items = []; try { items = ctx.dim.getEntities({ type: "minecraft:item", location: player.location, maxDistance: this.radius }); } catch { /* unloaded */ }
    if (!items.length) { warn(player, `§7No items on the ground within ${this.radius} blocks`); return false; }
    ctx.sound("mob.parrot.fly", player.location); ctx.wave(V.up(player.location, 0.2), "gold", { radius: 0.5, count: 24, speed: 8, size: 0.12, life: 0.5 });
    const each = (fn) => { if (player.dimension.id === ctx.dim.id) for (const e of items) if (e.isValid) { const to = V.sub(V.up(player.location, 0.6), e.location), d = V.len(to); if (d > 1) try { fn(e, to, d); } catch { /* picked up */ } } };
    for (let k = 0; k < 10; k++) ctx.later(k * 2 + 1, () => each((e, to, d) => { e.clearVelocity(); e.applyImpulse(V.scale(to, Math.min(0.9, 0.25 + d * 0.08) / d)); if (k % 3 === 0) ctx.glow(V.up(e.location, 0.2), "gold", { size: 0.1 }); }));
    ctx.later(24, () => each((e) => e.teleport(player.location)));   // the ones a wall stopped
  } },
  "mcrpg:echo_bell": { name: "Echo Bell", mana: "crystal", charges: 2, refill: 20, radius: 24, secs: 8, about: (t) => `marks every hostile mob within ${t.radius} blocks for ${t.secs} seconds, through walls too. Only you see the marks.`, use(ctx, player) {
    const mobs = foes(ctx, player.location, this.radius).filter((e) => !isPlayer(e) && !isHelper(e.typeId) && hostile(e))
      .sort((a, b) => V.dist(a.location, player.location) - V.dist(b.location, player.location));
    ctx.sound("block.bell.hit", player.location, { pitch: 1.3 }); ctx.wave(V.up(player.location, 1), "arcane", { radius: 0.5, count: 40, speed: 12, size: 0.14, life: 0.6 });
    if (!mobs.length) { notify(player, `§aNo hostile mobs within ${this.radius} blocks`); return false; }
    notify(player, `§d${mobs.length} hostile mob${mobs.length === 1 ? "" : "s"} near you`);
    for (let k = 0; k < this.secs * 4; k++) ctx.later(k * 5 + 1, () => { if (player.dimension.id === ctx.dim.id) for (const e of mobs.slice(0, 30)) if (e.isValid) echoMark(ctx, player, e); });
  } },
  "mcrpg:vine_hook": { name: "Vine Hook", mana: "growth", charges: 2, refill: 20, range: 20, about: (t) => `pulls you to the block you look at, up to ${t.range} blocks away. Crouch to let go.`, use(ctx, player) {
    const hit = ctx.wall(this.range);
    if (!hit) { warn(player, `§7Aim at a block within ${this.range} blocks`); return false; }
    if (hit.dist < 3) { warn(player, "§7Too close"); return false; }
    vinePull(ctx, player, hit);
  } },
  "mcrpg:ender_anchor": { name: "Ender Anchor", mana: "void", charges: 4, refill: 40, mins: 5, about: (t) => `marks the spot you stand on. Right-click again within ${t.mins} minutes to go back to it. The trip takes one charge.`, use(ctx, player) {
    const at = anchorOf(player), l = player.location;
    if (!at) {
      const mark = { x: +l.x.toFixed(2), y: +l.y.toFixed(2), z: +l.z.toFixed(2), d: player.dimension.id, until: Date.now() + this.mins * 60000 };
      player.setDynamicProperty(ANCHOR, JSON.stringify(mark));
      ctx.wave(V.up(l, 0.1), "ender", { radius: 0.8, count: 28, speed: 0.4, life: 0.9 }); ctx.sound("block.end_portal_frame.fill", l);
      notify(player, `§5Spot marked. §7Use the anchor again within ${this.mins} minutes to come back`, 80);
      ctx.later((this.mins - 1) * 1200, () => { if (anchorOf(player)?.until === mark.until) notify(player, "§5Ender Anchor: §71 minute left to go back"); });
      return false;   // the trip is what takes the charge
    }
    ctx.burst(V.up(l, 1), "ender", { count: 24, speed: 3 }); ctx.sound("mob.endermen.portal", l);
    player.teleport({ x: at.x, y: at.y, z: at.z }, { dimension: world.getDimension(at.d) });
    player.setDynamicProperty(ANCHOR, undefined);
    ctx.effect(player, "slow_falling", 20);   // a fall you were in the middle of ends here
    ctx.later(2, () => { const c = ctxOf(player); c.burst(V.up(player.location, 1), "ender", { count: 24, speed: 3 }); c.sound("mob.endermen.portal", player.location); });
  } },
  "mcrpg:saints_knucklebone": { name: "Saint's Knucklebone", mana: "stars", charges: 3, refill: 120, secs: 10, passive: true, about: (t) => `when a hit leaves you below ${LOW_HEALTH / 2} hearts, you get 4 extra hearts for ${t.secs} seconds.`, use(ctx, player) {
    ctx.effect(player, "absorption", this.secs * 20, 1);   // Absorption II: 4 hearts
    ctx.rise(V.up(player.location, 0.3), "holy", { count: 24, radius: 0.7, size: 0.14, life: 1 }); ctx.sound("random.totem", player.location, { volume: 0.4, pitch: 1.5 });
  } },
};

/** The Echo Bell's mark on one mob, for this player alone. Particles don't show through blocks, so behind a wall the mark is
 *  drawn on this side of it, on the line from your eyes to the mob; its size grows with the distance, so it always looks the same. */
function echoMark(ctx, player, mob) {
  const eye = player.getHeadLocation(), to = V.sub(V.up(mob.location, ctx.headOf(mob) + 0.4), eye), far = V.len(to), dir = V.norm(to), wall = ctx.wall(far, eye, dir);
  const d = wall ? Math.max(0.6, wall.dist - 0.25) : far;
  FX.glow(player, ctx.forward(d, eye, dir), FX.elementOf("arcane"), { shape: "star", size: 0.04 + d * 0.022, life: 0.35, color: wall ? [0.75, 0.45, 1] : [1, 0.6, 1] });
}

/** The Vine Hook: small tugs toward the block until you're there, stuck, or let go by crouching. (applyImpulse doesn't move players.) */
function vinePull(ctx, player, hit) {
  const side = hit.face !== "Up" && hit.face !== "Down", goal = V.sub(hit.point, V.scale(ctx.dir, 0.6));
  goal.y = hit.face === "Up" ? hit.point.y : hit.point.y - (hit.face === "Down" ? 2 : 0.6);   // your feet: on it, under it, or beside it
  ctx.sound("random.bow", player.location, { pitch: 0.7 }); ctx.sound("dig.vines", hit.point);
  let last = player.location, stuck = 0;
  const end = () => {
    if (side) ctx.push(player, V.scale(ctx.flatDir, 0.3), 0.45);   // up onto the ledge, if this is one
    if (!player.isOnGround) ctx.effect(player, "slow_falling", 40);
  };
  const tug = (k) => {
    if (player.dimension.id !== ctx.dim.id) return;
    const at = player.location, to = V.sub(goal, at), d = V.len(to);
    stuck = k && V.dist(at, last) < 0.15 ? stuck + 1 : 0; last = at;
    if (d < 1.3 || k >= 30 || stuck >= 5 || (k && player.isSneaking)) return end();
    const v = V.scale(to, Math.min(1.2, 0.35 + d * 0.12) / d);
    ctx.push(player, v, v.y + 0.08);   // 0.08: what gravity takes in a tick
    if (k % 2 === 0) ctx.streak(V.up(at, 1), hit.point, "nature", { step: 0.6, size: 0.1, life: 0.25 });
    ctx.later(2, () => tug(k + 1));
  };
  tug(0);
}

const ANCHOR = "mcrpg:anchor";
/** The spot this player marked with the Ender Anchor, while it still counts. Real time, saved on the player: a rejoin keeps it. */
function anchorOf(player) {
  try { const a = JSON.parse(String(player.getDynamicProperty(ANCHOR) ?? "null")); return a && a.until > Date.now() ? a : undefined; } catch { return undefined; }
}

/** Creative players keep what they throw. */
const creative = (player) => { try { return String(player.getGameMode()).toLowerCase() === "creative"; } catch { return false; } };
/** Right-click with a trinket. Returns true if the item is one (whether or not it was ready). */
export function useTrinket(player, typeId) {
  const t = TRINKETS[typeId];
  if (!t) return false;
  const s = st(player), now = system.currentTick;
  if (t.charges) { useCharge(player, typeId, t); return true; }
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

const time = (s) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`);
/** "2 of 3 charges", and when the next one comes. */
function chargeText(player, typeId, t) {
  const c = chargesOf(player, TRINKETS, typeId), n = Math.floor(c), left = secondsLeft(t, c);
  if (n >= t.charges) return `${n} of ${t.charges} charges`;
  return `${n} of ${t.charges} charges. Next in ${time(left.away)}, ${SOURCES[t.mana].kills ? "sooner when mobs die near you" : `or ${time(left.near)} ${SOURCES[t.mana].text}`}`;
}
/** A trinket with charges: use() first, and a charge goes only if it did something. */
function useCharge(player, typeId, t) {
  const s = st(player), now = system.currentTick, again = now - (s.trinketPress ?? -99) < 8;
  s.trinketPress = now;
  if (again) return;   // the button held down: one use a press
  if (t.passive) return warn(player, `§7${t.name} works by itself while you carry it. ${chargeText(player, typeId, t)}`, 80);
  if (chargesOf(player, TRINKETS, typeId) < 1) return warn(player, `§7${t.name}: ${chargeText(player, typeId, t)}`, 80);
  let done;
  try { done = t.use(ctxOf(player), player); } catch (e) { console.warn(`[runebound] ${typeId}: ${e}`); return; }
  if (done === false || creative(player)) return;
  spend(player, TRINKETS, typeId);
  notify(player, `§b${t.name}: §f${Math.floor(chargesOf(player, TRINKETS, typeId))} of ${t.charges} charges left`);
}
/** A hit left you alive with little health (events/damage.js): the trinkets that work by themselves. Once until you're back at 4 hearts. */
export function lowTrinkets(player) {
  for (const [id, t] of Object.entries(TRINKETS)) {
    if (!t.passive || !spend(player, TRINKETS, id)) continue;
    t.use(ctxOf(player), player);
    notify(player, `§e${t.name} guards you! §f${Math.floor(chargesOf(player, TRINKETS, id))} of ${t.charges} charges left`, 60);
  }
}
/** Every second (events/loops.js): charges come back. */
export const tickTrinkets = (player) => tickCharges(player, TRINKETS);
/** A mob died near players (events/life.js): the Blood Chalice fills. */
export const trinketsFeed = (mob) => mobDied(mob, world.getAllPlayers(), TRINKETS);
