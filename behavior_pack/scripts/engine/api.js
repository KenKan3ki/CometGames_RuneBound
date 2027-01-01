// The `ctx` object every spell's cast(ctx) receives. Spells only talk to the game through this,
// so content files never import "@minecraft/server" directly.
//
// Always call methods as ctx.method(...) (they use `this`).
import { bonusOf, topUp } from "./armor_sets.js";
import { EquipmentSlot, system } from "@minecraft/server";
import { shootArrow } from "./arrows.js";
import { isPlaying, songsOf, spendAllInspiration, toggleSong } from "./songs.js";
import { MINIONS, minionsOf, spotNear, summon as summonMinion } from "./summons.js";
import { isTaunted, taunt as tauntMob } from "./taunt.js";
import { CURSE_MULT, CURSE_SOULS, RISEN, RISEN_LIFE, crumbleIn, curse as curseMob, cursedBy, deathsNear, formOf, lastKillOf, maxRisen, placesTaken, raise as raiseRisen, risenOf, useDeath } from "./necro.js";
import { addCombo, comboPoints, comboText, gainRes, inFrenzy, resOf, spendCombo } from "./classes.js";
import { barGain } from "../food/meal_effect.js";
import { TOOLS } from "./config.js";
import { onBeat } from "./moments.js";
import { st } from "./state.js";
import { get } from "./registry.js";
import { runSeals, sealDamage } from "./seal_hooks.js";
import { notify } from "./notify.js";
import { refuse } from "./refuse.js";
import { homeOf, teleportHome } from "./home.js";
import { orderOf, sendAt, setOrder } from "./orders.js";
import { inParty, inPartyId, mayHit, partyOn, partyPet } from "./party.js";
import { isPlayer } from "./player.js";
import * as V from "./vec.js";
import * as FX from "./fx.js";
import { hold as holdFx } from "./fx_rune.js";
import { launch } from "./projectile.js";
import { groundAt, isStep, open, roomIn, spawnModel } from "./models.js";
import { slash as slashFx } from "./looks.js";
import { getMana, maxMana, setMana } from "./mana.js";
import { addUlt, ULT_PER_DAMAGE, ULT_PER_HIT, ULT_PER_KILL } from "./ultimate.js";
import { hostile, jobXp, masteryOf } from "./levels.js";
import { hitWithElement } from "./elements.js";
import { imbueHit } from "./imbue.js";
import { runHook, runeBoost } from "./runes.js";
import { noteGrown, noteHit, signal, skillHurt, struckBy, takeHealth, took, wasJustHit } from "./hits.js";
import { kit } from "./skill_kit.js";

/** What the runes on a summoning skill give the minion or risen it calls (Empower, Pack, Lasting, Lifebond, Second Life). */
const helperRunes = (m = {}) => ({ dmg: (m.minionDmg ?? 1) * (m.pack ? 0.6 : 1), boundMult: m.boundMult ?? 1, pack: !!m.pack, hp: m.pack ? 0.6 : 1,
  more: m.lasting ? 0.5 : 0, lasting: !!m.lasting, lifebond: !!m.lifebond, secondLife: !!m.secondLife });
/** A spot a block and a half to the side, for the second of a pair. */
const beside = (ctx, at) => { const d = ctx.flatDir; return { x: at.x - d.z * 1.5, y: at.y, z: at.z + d.x * 1.5 }; };

/** Mobs marked by the Mark rune: entity id -> tick the mark ends. */
const marks = new Map();
const UNDEAD = ["undead"];
const isUndead = (e) => { try { return UNDEAD.some((f) => e.matches?.({ families: [f] })); } catch { return false; } };

const NOT_TARGETS = ["minecraft:item", "minecraft:xp_orb", "minecraft:arrow", "minecraft:lightning_bolt",
  "minecraft:area_effect_cloud", "minecraft:fireworks_rocket", "minecraft:snowball", "minecraft:egg",
  "mcrpg:fx_model", "mcrpg:ice_spike", "mcrpg:stone_spike", "mcrpg:fireball",
  "mcrpg:rune_plane", "mcrpg:rune_airship", "mcrpg:rune_sling", "mcrpg:rune_raft", "mcrpg:rune_lift", "mcrpg:rune_roadster", "mcrpg:rune_drill", "mcrpg:rune_ballista", "mcrpg:rune_bell"];   // or a spell cast from your seat would hit your own ship
export const UNBREAKABLE = new Set(["minecraft:bedrock", "minecraft:barrier", "minecraft:command_block", "minecraft:chain_command_block",
  "minecraft:repeating_command_block", "minecraft:end_portal_frame", "minecraft:end_portal", "minecraft:portal",
  "minecraft:reinforced_deepslate", "minecraft:structure_block", "minecraft:jigsaw", "minecraft:light_block",
  "minecraft:allow", "minecraft:deny", "minecraft:border_block", "minecraft:end_gateway"]);

/**
 * @typedef {object} SpellCtx
 * @property {import("@minecraft/server").Player} player
 * @property {import("@minecraft/server").Dimension} dim
 * @property {import("@minecraft/server").Vector3} origin
 * @property {import("@minecraft/server").Vector3} dir
 * @property {import("@minecraft/server").Vector3} center
 * @property {string} tool
 * @property {number} power
 * @property {number} range
 * @property {boolean} fromImpact
 * @property {number} homing degrees per tick a bolt may turn toward a mob (Homing rune)
 * @property {number} now
 */
const Ctx = {
  v: V,
  get now() { return system.currentTick; },
  get lastHurt() { return st(this.player).lastHurt; },
  get channeling() { return !!st(this.player).channel; },
  get flatDir() { return V.flat(this.dir); },

  /** A copy of this ctx with some fields changed. */
  /** @this {SpellCtx & Record<string, any>} */
  with(changes) { return Object.assign(Object.create(Ctx), this, changes); },
  /** A copy whose damage counts even on a mob that was hit a moment ago (engine/hits.js): for what goes off on a hit's own tick. */
  /** @this {SpellCtx & Record<string, any>} */
  sure() { return this.with({ mod: { ...(this.mod ?? {}), memo: {}, sure: true } }); },
  /** The point `d` blocks along the aim. */
  /** @this {SpellCtx & Record<string, any>} */
  forward(d, from = this.origin, dir = this.dir) { return V.add(from, V.scale(dir, d)); },

  // ---- Finding things ----
  /** Cast a ray. Returns { entity?, block?, point, dist } for whichever is hit first. */
  /** @this {SpellCtx & Record<string, any>} */
  ray(maxDistance = this.range, from = this.origin, dir = this.dir) {
    let entity, eDist = Infinity;
    try {
      for (const h of this.dim.getEntitiesFromRay(from, dir, { maxDistance, excludeTypes: NOT_TARGETS }))
        if (h.entity.id !== this.player.id && h.distance < eDist) { entity = h.entity; eDist = h.distance; }
    } catch { /* unloaded */ }
    let bHit;
    try { bHit = this.dim.getBlockFromRay(from, dir, { maxDistance, includeLiquidBlocks: false, includePassableBlocks: false }); } catch { /* unloaded */ }
    const bPoint = bHit ? V.add(bHit.block.location, bHit.faceLocation) : undefined;
    const bDist = bPoint ? V.dist(from, bPoint) : Infinity;
    if (entity && eDist <= bDist) return { entity, point: this.forward(eDist, from, dir), dist: eDist };
    if (bHit) return { block: bHit.block, point: bPoint, dist: bDist, face: bHit.face };
    return { point: this.forward(maxDistance, from, dir), dist: maxDistance };
  },
  /** The first wall on a line, mobs ignored: { block, point, dist, face }, or undefined. */
  /** @this {SpellCtx & Record<string, any>} */
  wall(maxDistance, from = this.origin, dir = this.dir) {
    try {
      const b = this.dim.getBlockFromRay(from, dir, { maxDistance, includeLiquidBlocks: false, includePassableBlocks: false });
      if (!b) return undefined;
      const point = V.add(b.block.location, b.faceLocation);
      return { block: b.block, point, dist: V.dist(from, point), face: b.face };
    } catch { return undefined; }
  },
  /** Living things within `r` blocks of `loc`, never the caster. */
  /** @this {SpellCtx & Record<string, any>} */
  mobsNear(loc = this.center, r = 4) {
    try {
      return this.dim.getEntities({ location: loc, maxDistance: r, excludeTypes: NOT_TARGETS, excludeFamilies: ["inanimate"] })
        .filter((e) => this.isFoe(e));
    } catch { return []; }
  },
  /** 0.42.0: may your spells hit this? Not you, your party (party.js), your pets and theirs. Players outside your party: yes. */
  /** @this {SpellCtx & Record<string, any>} */
  isFoe(e) { return !!e && !e.nobody && e.id !== this.player.id && !this.isMyPet(e) && (isPlayer(e) ? mayHit(this.player, e) : !partyPet(this.player, e)); },
  /** Is this a player you help: you or someone in your party? */
  /** @this {SpellCtx & Record<string, any>} */
  isAlly(e) { return inParty(this.player, e); },
  /** The same for a player who isn't here (Resurrection). */
  /** @this {SpellCtx & Record<string, any>} */
  isAllyId(id) { return inPartyId(this.player, id); },
  /** The closest mob roughly in front of the aim (minDot 1 = dead centre, 0 = 90°). */
  /** @this {SpellCtx & Record<string, any>} */
  nearestInFront(maxDist = 12, minDot = 0.6) {
    let best, bestD = Infinity;
    for (const e of this.mobsNear(this.origin, maxDist)) {
      const to = V.sub(V.up(e.location, 1), this.origin), d = V.len(to);
      if (V.dot(V.scale(to, 1 / (d || 1)), this.dir) >= minDot && d < bestD) { best = e; bestD = d; }
    }
    return best;
  },
  /** @this {SpellCtx & Record<string, any>} */
  nearest(maxDist = 12, loc = this.center) {
    let best, bestD = Infinity;
    for (const e of this.mobsNear(loc, maxDist)) { const d = V.dist(e.location, loc); if (d < bestD) { best = e; bestD = d; } }
    return best;
  },

  // ---- Reporting a hit (what "On Hit" continues from) ----
  // A spell's cast() returns what it hit: the result of ray() works as is (a miss has no entity/block),
  // or use these. Returning nothing means "didn't hit anything". Only a mob or block counts as a hit.
  /** @this {SpellCtx & Record<string, any>} */
  hitEntity(e) { return e ? { point: V.up(e.location, 1), ...(e.nobody ? {} : { entity: e }) } : undefined; },
  /** @this {SpellCtx & Record<string, any>} */
  hitBlock(b) { return b ? { point: V.add(b.location, { x: 0.5, y: 0.5, z: 0.5 }), block: b } : undefined; },
  /**
   * For spells that hit something later (projectiles over several ticks, landings…).
   * const l = ctx.landLater(); … l.land(hit) when something is hit (first one wins); l.done() when nothing more can hit.
   * return l.promise;
   * @this {SpellCtx & Record<string, any>}
   */
  landLater() {
    let resolve, settled = false;
    const promise = new Promise((r) => { resolve = r; });
    return {
      promise,
      land: (h) => { if (!settled && h && (h.entity || h.block)) { settled = true; resolve(h); } },
      done: () => { if (!settled) { settled = true; resolve(undefined); } },
    };
  },

  // ---- Affecting entities ----
  /**
   * Damage, scaled by the spell's power (tool bonus, Empower, Quicken...), the wand and seals,
   * and the hit runes (Execute, Lucky Strike, Mark, Leech, Siphon). cause: "magic", "fire", "freezing"...
   * Returns the damage dealt.
   * @this {SpellCtx & Record<string, any>}
   */
  hurt(e, amount, cause = "magic", elName) {
    if (!e?.isValid || !(amount > 0) || !this.isFoe(e)) return 0;
    const m = this.mod ?? {};
    let mult = this.power * (this.dmgMult ?? 1) * (this.elemMult?.[elName] ?? 1);
    const health = e.getComponent?.("minecraft:health");
    const before = health?.currentValue ?? 0;
    const grow = this.grow ?? 1;
    if (isPlayer(e)) mult /= grow;   // players don't grow like mobs do (growth.js)
    if (this.isMarked(e)) mult *= 1.25;
    mult *= runeBoost(this, e, { hp: before, max: health?.effectiveMax || 20 });
    if (m.payback && !(m.memo.paid ??= new Set()).has(e.id)) { m.memo.paid.add(e.id); amount += m.payback / grow; }   // once per mob
    if (m.lucky && Math.random() < 0.25) { mult *= 3; FX.burst(this.dim, V.up(e.location, 1.2), FX.elementOf("gold"), { count: 16, speed: 4, size: 0.16, life: 0.5 }); }
    if (this.lowHpMult && this.lowHpMult !== 1) {
      const ph = this.player.getComponent("minecraft:health");
      if (ph && ph.currentValue / (ph.effectiveMax || 20) < 0.3) mult *= this.lowHpMult;
    }
    if (onBeat(this.player)) { mult *= 1.5; this.burst(V.up(e.location, 1.2), "gold", { count: 10, speed: 3, size: 0.16, life: 0.4 }); this.notify("§6♪ On the beat!"); }   // Metronome
    if ((st(this.player).bloodOath ?? 0) > system.currentTick) mult *= 1.5;   // Blood Oath
    if (m.holyBane && isUndead(e)) mult *= m.holyBane;
    if (this.cls === "rogue" && isTaunted(e)) mult *= 1.3;
    if (cursedBy(e) === this.player.id) mult *= CURSE_MULT;   // 0.13.0: the Necromancer's Curse   // phase 5: Rogues hit mobs a Vanguard taunted harder
    const holy = this.cls === "cleric" && elName === "holy";
    const twice = holy && !m.holyBane && isUndead(e) ? this.undeadMult ?? 2 : 1;
    mult *= twice;   // the Bone Sceptre makes it 3   // phase 5: the Cleric's holy attacks hurt undead twice as much
    let raw = amount * mult;
    if (!this.chained) raw += sealDamage(this.player, this, e, { damage: raw, hp: before, max: health?.effectiveMax || 20 });   // Momentum, First Blood, Pin, Huntsman
    const guarded = wasJustHit(e), plain = isPlayer(e) ? 1 : grow;   // plain: what comes back from damage goes by the damage without growth
    // a player protected by an earlier hit: this one waits for the protection to end, so armor and extra hearts count (hits.js)
    const waits = !!m.sure && guarded && isPlayer(e);
    try { if (waits) takeHealth(e, raw, { cause, damagingEntity: this.player }, () => this.onKill(e)); else e.applyDamage(raw, { cause, damagingEntity: this.player }); } catch { return 0; }
    let after = e.isValid ? (health?.currentValue ?? before) : 0;
    let dealt = health ? Math.max(0, before - after) || raw : raw;
    if (!waits && before - after > 0) { skillHurt(e, cause); if (plain !== 1) noteGrown(e, cause, plain); took(e, before - after); }
    const full = guarded && !waits && !!health && before - after >= raw - 0.01;   // 0.39.0: the protection had just run out, and this hit starts it again
    // a copy made by a rune (Twin, Split, Fork...) lands in full, even on a mob that was just hit (engine/hits.js)
    if (m.sure && guarded && !waits && health && e.isValid && after > 0 && before - after < raw - 0.01) {
      dealt = Math.max(0, before - after) + takeHealth(e, raw - Math.max(0, before - after), { cause, damagingEntity: this.player }, () => this.onKill(e));
      after = health.currentValue ?? after;
    }
    noteHit(e, full);
    const leech = (m.leech ?? 0) + (this.leech ?? 0);
    if (leech > 0) this.heal(this.player, dealt / plain * leech);
    const siphon = (m.siphon ?? 0) + (this.siphon ?? 0);
    if (siphon > 0) { const max = maxMana(this.seals ?? [], this.player); setMana(this.player, getMana(this.player) + dealt / plain * siphon, max); }
    runHook(this, "onDamage", e, dealt);
    if (!e.isValid || after <= 0) this.onKill(e);
    // Runebound: a Mage's spell hitting a mob is the Mage's job in a fight (1 XP a hit, paid out each second).
    // 0.2.1: hostile mobs only, so hitting sheep or cows gives nothing.
    if (this.cls === "mage" && dealt > 0 && !this.chained && hostile(e)) jobXp(this.player, 1);
    if (holy && dealt > 0) gainRes(this.player, dealt / plain / twice * (resOf("cleric").perHolyDamage ?? 0) * barGain(this.player), "cleric");
    if (holy && dealt > 0 && (st(this.player).avenge ?? 0) > system.currentTick) this.avenge(e, dealt / plain);   // Avenging Light
    if (!this.ult) addUlt(this.player, ULT_PER_HIT + dealt / plain * ULT_PER_DAMAGE);   // ultimates don't charge the meter
    if (this.trigger && dealt > 0) imbueHit(this.player, e, () => makeCtx(this.player, "other", { cls: this.cls }).sure());   // 0.60.0: a skill's hit (a seal or a trinket has no trigger)
    return dealt;
  },
  /** A spell of this player's killed a mob (On Kill rune, Spellthief seal). */
  /** @this {SpellCtx & Record<string, any>} */
  onKill(e) {
    const s = st(this.player);
    s.lastKill = system.currentTick;
    runHook(this, "onKill", e);
    if (!this.ult) addUlt(this.player, ULT_PER_KILL);
    if (this.killMana) setMana(this.player, getMana(this.player) + this.killMana, maxMana(this.seals ?? [], this.player));
  },
  /** Give the caster mana (Second Wind and the like). */
  /** @this {SpellCtx & Record<string, any>} */
  restoreMana(n) { setMana(this.player, getMana(this.player) + n, maxMana(this.seals ?? [], this.player)); },
  /** 0.11.0 Bard: start or stop a song (engine/songs.js). */
  song(id) {
    let held; try { held = this.player.getComponent("minecraft:equippable")?.getEquipment("Mainhand")?.typeId; } catch { /* none */ }
    return toggleSong(this.player, id, held, { factor: this.price?.factor ?? 1, mod: this.mod });
  },
  isPlaying(id) { return isPlaying(this.player, id); },
  /** 0.12.0 Summoner: call a minion (a MINIONS type) about two blocks in front of you. Returns the entity. */
  summon(type, at = spotNear(this.player)) {
    const o = helperRunes(this.mod);
    if (this.mod?.sub && this.fromImpact) at = { ...groundAt(this.dim, this.origin) };   // where the main scroll landed, a step toward you
    if (this.mod?.sub) { o.dmg /= 2; o.hp /= 2; o.boundMult /= 2; }   // half the health and damage, for half the locked mana
    const e = summonMinion(this.player, type, at, this.wand ?? {}, o);
    if (!e) this.refund();
    if (e && o.pack) summonMinion(this.player, type, beside(this, at), this.wand ?? {}, { ...o, second: true });
    return e;
  },
  /** 0.48.1: the summon couldn't be placed, so what this skill cost comes back. Once per use: a rune that casts it again was paid for only once. */
  refund() {
    if (!this.once("refund")) return;
    this.giveBack();
    this.refuse();
  },
  /** What this skill's share of the price was, back on your bar. Returns how much. */
  giveBack() {
    const total = (this.prices ?? []).reduce((n, p) => n + p.cost, 0), back = total ? (this.paid ?? 0) * (this.price?.cost ?? 0) / total : 0;
    if (back) gainRes(this.player, back, this.cls);
    if (this.price?.slow) st(this.player).slow = Math.max(0, (st(this.player).slow ?? 0) - this.price.slow);
    return back;
  },
  /** Your living minions, oldest first: [{ id, type, entity }]. */
  minions() { return minionsOf(this.player); },
  minionName(type) { return MINIONS[type]?.name ?? type; },
  /** 0.13.0 Necromancer: raise a risen (a RISEN type) at `at`. Returns the entity. */
  raise(type, at = spotNear(this.player), more = {}) {
    const o = { ...helperRunes(this.mod), ...more };
    const e = this.stay(raiseRisen(this.player, type, at, this.dim, o));
    if (e && o.pack) this.stay(raiseRisen(this.player, type, beside(this, at), this.dim, o));
    return e;
  },
  /** A risen called by a sub is as strong as any but stays half as long. */
  stay(e) { if (e && this.mod?.sub) crumbleIn(this.player, e, RISEN_LIFE * (this.mod.lasting ? 15 : 10)); return e; },
  /** 0.43.0: the mode your summons and risen are in (orders.js), changing it, and sending them all at one mob whatever the mode: a 1-damage tap from
   *  you, which their "owner hurt target" behaviour picks up. */
  orders() { return orderOf(this.player); },
  setOrders(o) { setOrder(this.player, o, this.helpers()); },
  helpers() { return [...minionsOf(this.player), ...risenOf(this.player)].map((m) => m.entity); },
  /** @this {SpellCtx & Record<string, any>} */
  sendAt(mob) {
    if (mob.nobody) return;
    sendAt(this.player, mob, this.helpers());
    try { mob.applyDamage(1, { cause: "entityAttack", damagingEntity: this.player }); } catch { /* immune */ }
  },
  /** Your living risen, oldest first. */
  risen() { return risenOf(this.player); },
  /** Is there a place left for one more? */
  risenRoom() { return placesTaken(risenOf(this.player)) < maxRisen(this.player); },
  risenName(type) { return RISEN[type]?.name ?? type; },
  /** Which risen a dead mob comes back as. */
  formOf(typeId) { return formOf(typeId); },
  /** The last mob you or your risen killed in the last 10 s, or undefined; and the deaths near you in the last 30 s. */
  lastKill(range = 16) { return lastKillOf(this.player, range); },
  deathsNear(range = 16, ticks = undefined) { return deathsNear(this.player, range, ticks); },
  useDeath(d) { useDeath(d); },
  /** Curse a mob for `ticks`: it takes 50% more damage from you and your risen, and gives 3 souls if it dies cursed (half of that from a sub). */
  curse(e, ticks) { if (!e.nobody) curseMob(e, this.player, ticks, this.mod?.sub ? CURSE_SOULS / 2 : CURSE_SOULS); },
  /** 0.11.0 Bard: the Finale takes all your Inspiration (0 if you have less than `min`) and ends your songs. As a sub it counts it all, does half as much with it and takes half. */
  spendAllInspiration(min = 0) { return spendAllInspiration(this.player, min, this.mod?.sub ? 0.5 : 1); },
  /** 0.10.0: your own tamed pets (the Ranger's hawk, wolves, cats...) are never hit by your skills. */
  isMyPet(e) {
    try { const t = e.getComponent?.("minecraft:tameable"); return !!t?.isTamed && t.tamedToPlayerId === this.player.id; } catch { return false; }
  },
  /** Is this mob undead (zombies, skeletons, the Wither...)? */
  isUndead(e) { return isUndead(e); },
  /** A radius changed by the Widen rune and the wand. */
  /** @this {SpellCtx & Record<string, any>} */
  area(r) { return r * (this.mod?.areaMult ?? 1) * (this.areaMult ?? 1); },
  /** A reach in blocks, changed by the Far Reach and Quicken runes. */
  /** @this {SpellCtx & Record<string, any>} */
  reach(n) { return n * (this.mod?.rangeMult ?? 1); },
  /** How long something lasts, in ticks, changed by the Steady and Quicken runes. */
  /** @this {SpellCtx & Record<string, any>} */
  lasts(ticks) { return Math.round(ticks * (this.mod?.lastMult ?? 1)); },
  /** Where an area skill goes off: at your feet, or where the skill before it hit (On Hit rune). */
  get here() { return this.fromImpact ? this.center : this.player.location; },
  /** Aim for skills that don't fly like a bolt: with the Homing rune, straight at the mob nearest your aim. */
  /** @this {SpellCtx & Record<string, any>} */
  aimed(range = this.range) {
    const t = this.mod?.homing ? this.nearestInFront(range, 0.55) : undefined;
    return t ? V.norm(V.sub(V.up(t.location, 0.9), this.origin)) : this.dir;
  },
  /** Who a helping skill reaches: the one it's for, and with Shared Light the player nearest to them (or your nearest pet or minion). */
  /** @this {SpellCtx & Record<string, any>} */
  targets(who) {
    if (this.mod?.sub && this.fromImpact) return [who, ...this.playersNear(this.center, 5).filter((p) => p.id !== who?.id)];   // a sub helps your party where it goes off too
    if (!this.mod?.shared || !who) return [who];
    const near = (list) => list.filter((p) => p?.isValid !== false && p.id !== who.id && V.dist(p.location, who.location) <= 12)
      .sort((a, b) => V.dist(a.location, who.location) - V.dist(b.location, who.location))[0];
    const other = near(this.playersNear(who.location, 12)) ?? near(this.pets());
    if (other) this.streak(V.up(who.location, 1), V.up(other.location, 0.8), "holy", { step: 0.3, size: 0.12 });
    return other ? [who, other] : [who];
  },
  /** Your pets, minions and risen near you. */
  /** @this {SpellCtx & Record<string, any>} */
  pets(r = 32) {
    const out = [...minionsOf(this.player).map((m) => m.entity), ...risenOf(this.player).map((m) => m.entity)];
    try { for (const e of this.dim.getEntities({ location: this.player.location, maxDistance: r })) if (this.isMyPet(e) && !out.some((o) => o.id === e.id)) out.push(e); } catch { /* unloaded */ }
    return out;
  },
  /** Send your pets and minions at a mob: they run faster and deal 25% more to it for `ticks`. Returns how many. */
  /** @this {SpellCtx & Record<string, any>} */
  signalPets(mob, ticks = 100) {
    const mine = this.pets();
    if (!mine.length) return 0;
    signal(mob, this.player.id, ticks, 1.25);
    for (const e of mine) {
      try { e.addEffect("speed", 60, { amplifier: 1, showParticles: false }); } catch { /* gone */ }
      this.streak(V.up(e.location, 0.6), V.up(mob.location, 0.8), "nature", { step: 0.5, size: 0.12 });
    }
    return mine.length;
  },
  /** Give the class playing this skill `n` of its own bar: half as a sub. */
  /** @this {SpellCtx & Record<string, any>} */
  gain(n) { if (this.cls) gainRes(this.player, this.mod?.sub ? n / 2 : n, this.cls); },
  /** Half of a number of things (arrows, combo points) as a sub, rounded up. */
  /** @this {SpellCtx & Record<string, any>} */
  half(n) { return this.mod?.sub ? Math.ceil(n / 2) : n; },
  /** You and your party within `r` blocks of where the skill goes off: you're always one of them, also when a sub goes off far from you. */
  /** @this {SpellCtx & Record<string, any>} */
  party(r) { const p = this.player; return [p, ...this.playersNear(this.here, this.area(r)).filter((x) => x.id !== p.id)]; },
  /** Is the class in its Frenzy (Barbarian)? How many songs are playing (Bard)? */
  get frenzied() { return this.cls === "barbarian" && inFrenzy(this.player); },
  songsPlaying() { return songsOf(this.player).length; },
  /** Something a rune does once per use of the skill (or once per mob: pass its id): true the first time. */
  /** @this {SpellCtx & Record<string, any>} */
  once(key) { const m = (this.mod.memo ??= {}), k = `once:${key}`; if (m[k]) return false; m[k] = true; return true; },
  /** Are you behind this mob, or hidden by Vanish? */
  /** @this {SpellCtx & Record<string, any>} */
  unseenBy(e) {
    if ((st(this.player).vanishUntil ?? 0) > system.currentTick) return true;
    const marked = st(this.player).deathMark; if (marked?.id === e?.id && marked?.until > system.currentTick) return true;   // Marked for Death
    try {
      const look = e.getViewDirection(), to = V.sub(this.player.location, e.location), len = Math.hypot(to.x, to.z) || 1;
      return (look.x * to.x + look.z * to.z) / len < -0.35;
    } catch { return false; }
  },
  /** Is this mob under your curse? */
  /** @this {SpellCtx & Record<string, any>} */
  isCursed(e) { return cursedBy(e) === this.player.id; },
  /** Finish a mob off, whatever protection it has right now. */
  /** @this {SpellCtx & Record<string, any>} */
  slay(e) { if (this.isFoe(e)) takeHealth(e, 9999, { cause: "magic", damagingEntity: this.player }, () => this.onKill(e)); },
  /** A mob you just killed gets up as your risen for `ticks` (the Necromancer's Grave Gift rune). */
  /** @this {SpellCtx & Record<string, any>} */
  riseAgain(mob, ticks) {
    const id = mob.id;
    this.later(8, () => {
      const d = deathsNear(this.player, 40).find((x) => x.id === id);
      if (!d) return;
      useDeath(d);
      const e = raiseRisen(this.player, formOf(d.typeId), d.loc, this.dim);
      if (!e) return;
      crumbleIn(this.player, e, ticks);
      this.rise(d.loc, "shadow", { count: 20, radius: 0.6, size: 0.14, life: 1 });
      this.sound("mob.zombie.unfect", d.loc, { volume: 0.8, pitch: 0.9 });
    });
  },
  /** Fork: two small shots fly on from a mob (for skills that aren't bolts; bolts do it themselves). */
  /** @this {SpellCtx & Record<string, any>} */
  forkFrom(e, dir, damage, element) {
    if (!this.mod?.forks || !e) return;
    const sub = this.with({ mod: { ...this.mod, sure: true, forks: 0, pierce: 0, bounces: 0 } });
    const flat = V.flat(dir);
    for (const a of [-35, 35]) sub.bolt({ child: true, from: V.up(e.location, 1), dir: V.rotY(flat, a), range: 10, speed: 1.4, element, size: 0.16, hits: { damage: damage * 0.6 }, skip: [e.id] });
  },
  /** The spell's element, unless a rune (Chaos) changed it. */
  /** @this {SpellCtx & Record<string, any>} */
  el(name) { return this.mod?.element ?? name; },
  /** Mark a mob: spells of yours deal 25% more to it for `ticks`. */
  /** @this {SpellCtx & Record<string, any>} */
  mark(e, ticks = 160) {
    marks.set(e.id, system.currentTick + ticks);
    for (let k = 0; k * 20 < ticks; k++) this.later(k * 20 + 1, () => { if (e.isValid && (marks.get(e.id) ?? 0) > system.currentTick) FX.ring(this.dim, V.up(e.location, 2.2), FX.elementOf("gold"), { radius: 0.35, count: 8, speed: 0.1, size: 0.1, life: 0.9 }); });
    if (marks.size > 200) for (const [k, t] of marks) if (t < system.currentTick) marks.delete(k);
  },
  isMarked(e) { return (marks.get(e.id) ?? 0) > system.currentTick; },
  /** @this {SpellCtx & Record<string, any>} */
  burn(e, seconds) { try { if (e.setOnFire(seconds, true) !== false) struckBy(e, this.player); } catch { /* fireproof */ } },
  /** @this {SpellCtx & Record<string, any>} */
  // 0.21.1: effects a spell gives a player (Haste, Resistance...) show no swirl of particles around them;
  // mobs keep theirs, so you can still see which ones are slowed or poisoned.
  effect(e, name, ticks, amplifier = 0) { ticks = this.lasts(ticks); amplifier += this.mod?.songUp ?? 0; try { e.addEffect(name, ticks, { amplifier, showParticles: e.typeId !== "minecraft:player" }); } catch { /* immune */ } },
  /** 0.72.0: corners snap shut round a mob that's held in place, on your side of it so that its body doesn't hide them. @this {SpellCtx & Record<string, any>} */
  corners(e, color) {
    if (!e?.isValid || e.nobody) return;
    const tall = this.headOf(e), at = V.up(e.location, tall / 2), to = V.flat(V.sub(this.player.location, e.location));
    holdFx(this.dim, V.add(at, V.scale(to, 0.6)), { color, size: Math.min(1.6, tall / 2) });
  },
  /** @this {SpellCtx & Record<string, any>} */
  heal(e, hp) {
    const h = e?.getComponent("minecraft:health");
    if (!h) return 0;
    const before = h.currentValue;
    const give = (hp + (this.mod?.songUp ?? 0)) * (this.healMult ?? 1) * (this.mod?.healMult ?? 1) * bonusOf(this.player, "cleric", "heals", 1) * this.linkMult(e);
    h.setCurrentValue(Math.min(before + give, h.effectiveMax));   // Lightbearer set +15%   // the Golden Sceptre heals 30% more
    const restored = Math.max(0, (h.currentValue ?? before) - before);
    this.linkedHeal(e, give);
    if (restored > 0) this.healed(e, restored);
    // Overflow: what doesn't fit becomes extra hearts, 4 at most
    if (this.mod?.overflow && give - restored >= 1) {
      this.effect(e, "absorption", 400, Math.min(2, Math.ceil((give - restored) / 4)) - 1);
      this.rise(V.up(e.location, 0.4), "gold", { count: 12, radius: 0.6, size: 0.12, life: 0.8 });
    }
    return restored;
  },
  /**
   * Runebound Cleric: a heal or shield of yours landed for `hp` health points. Faith fills by that much; in a
   * fight (you or they fought in the last 10 s) it is also the Cleric's job, so it gives class XP. Healing
   * someone at full health restores nothing, so it gives nothing.
   * @this {SpellCtx & Record<string, any>}
   */
  healed(e, hp) {
    if (this.cls !== "cleric" || !(hp > 0)) return;
    gainRes(this.player, hp * (resOf("cleric").perHeal ?? 1) * barGain(this.player) * (this.mod?.faithMult ?? 1), "cleric");
    const now = system.currentTick, fought = (p) => p && now - (st(p).lastCombat ?? -99999) < 200;
    if (fought(this.player) || (e?.typeId === "minecraft:player" && fought(e))) jobXp(this.player, hp * 0.5);
  },
  /** Absorption hearts (a shield) on `e` for `seconds`: 2 hearts per level. Counts as a heal for the Cleric. */
  /** @this {SpellCtx & Record<string, any>} */
  shield(e, level, seconds) {
    if (!e?.isValid) return;
    this.effect(e, "absorption", Math.round(seconds * 20), Math.max(0, level - 1));
    this.healed(e, level * 4 * (this.mod?.sub ? 0.5 : 1));
  },
  /** Knock an entity: `horizontal` is a direction+strength on the ground, `up` the vertical strength. */
  /** @this {SpellCtx & Record<string, any>} */
  push(e, horizontal, up = 0) {
    try { e.applyKnockback({ x: horizontal.x, z: horizontal.z }, up); }
    catch { try { const l = Math.hypot(horizontal.x, horizontal.z) || 1; e.applyKnockback(horizontal.x / l, horizontal.z / l, l, up); } catch { /* immovable */ } }
  },
  /** @this {SpellCtx & Record<string, any>} */
  teleport(loc, opts = {}) { try { this.player.teleport(loc, { dimension: this.dim, ...opts }); return true; } catch { return false; } },
  /** Teleport there turned towards `at`, looking as far up or down as before. (facingLocation tips your view up at the mob.) */
  /** @this {SpellCtx & Record<string, any>} */
  teleportTurned(loc, at) {
    const r = this.player.getRotation(), x = at.x - loc.x, z = at.z - loc.z;
    return this.teleport(loc, { rotation: { x: r.x, y: Math.hypot(x, z) < 0.1 ? r.y : Math.atan2(-x, z) * 180 / Math.PI } });   // no room behind it: you stand in the mob
  },
  /** Teleport forward up to maxDist blocks without ending up inside a wall. Returns where they landed. */
  /** @this {SpellCtx & Record<string, any>} */
  walk(maxDist, dir = this.dir) {
    let safe;
    const from = this.standAt(this.player.location);
    for (let d = 1; d <= maxDist; d += 0.5) {
      let feet = V.add(from, V.scale(dir, d));
      if (!this.roomAt(feet)) {
        if (!isStep(this.block(feet))) break;
        feet = { ...feet, y: Math.floor(feet.y) + 1 };
        if (!this.roomAt(feet)) break;
      }
      safe = feet;
    }
    if (safe) this.teleport(safe);
    return safe;
  },
  /** @this {SpellCtx & Record<string, any>} */
  home() { return homeOf(this.player); },
  /** @this {SpellCtx & Record<string, any>} */
  teleportHome() { teleportHome(this.player); },
  /** Repair the item in the main hand by `amount` durability. */
  /** @this {SpellCtx & Record<string, any>} */
  repairHeld(amount) {
    const eq = this.player.getComponent("minecraft:equippable");
    const item = eq?.getEquipment(EquipmentSlot.Mainhand);
    const dur = item?.getComponent("minecraft:durability");
    if (!dur) return false;
    dur.damage = Math.max(0, dur.damage - amount);
    eq.setEquipment(EquipmentSlot.Mainhand, item);
    return true;
  },

  // ---- Blocks ----
  /** @this {SpellCtx & Record<string, any>} */
  block(loc) { try { return this.dim.getBlock(V.floor(loc)); } catch { return undefined; } },
  /** Can you stand here, feet and head? Plants are fine; walls, water and lava aren't. */
  /** @this {SpellCtx & Record<string, any>} */
  roomAt(loc) { return roomIn(this.block(loc)) && roomIn(this.block(V.up(loc, 1))); },
  /** Standing on a path, farmland, a slab or deep snow, your feet are inside that block: the place just above it. Anywhere else, `loc` as it is. */
  /** @this {SpellCtx & Record<string, any>} */
  standAt(loc) {
    const b = this.block(loc), y = Math.floor(loc.y);
    return b && loc.y > y && !roomIn(b) && !b.isLiquid && (!open(b) || b.typeId === "minecraft:snow_layer") ? { ...loc, y: y + 1 } : loc;
  },
  /** Would something thrown stop here? Not at plants or in water. */
  /** @this {SpellCtx & Record<string, any>} */
  wallAt(loc) { const b = this.block(loc); return !!b && !open(b) && !b.isLiquid; },
  /** Break a block like a player would (it drops). Refuses bedrock, portals, command blocks... */
  /** @this {SpellCtx & Record<string, any>} */
  breakBlock(b) {
    if (!b || b.isAir || b.isLiquid || UNBREAKABLE.has(b.typeId)) return false;
    const { x, y, z } = b.location;
    try { this.dim.runCommand(`setblock ${x} ${y} ${z} air destroy`); return true; } catch { return false; }
  },
  /** @this {SpellCtx & Record<string, any>} */
  setBlock(b, typeId) { try { b.setType(typeId); return true; } catch { return false; } },

  // ---- Visuals and sound ----
  /** @this {SpellCtx & Record<string, any>} */
  fx(id, loc = this.center) { try { this.dim.spawnParticle(id, loc); } catch { /* unloaded */ } },
  /** @this {SpellCtx & Record<string, any>} */
  beam(id, dist, from = this.origin, dir = this.dir) { for (let d = 0.5; d <= dist; d += 0.6) this.fx(id, this.forward(d, from, dir)); },
  /** @this {SpellCtx & Record<string, any>} */
  ring(id, center = this.center, r = 3, step = 15) {
    for (let a = 0; a < 360; a += step) this.fx(id, V.add(center, { x: Math.cos(a * Math.PI / 180) * r, y: 0.3, z: Math.sin(a * Math.PI / 180) * r }));
  },
  /** @this {SpellCtx & Record<string, any>} */
  sound(id, loc = this.center, o) { FX.sound(this.dim, id, loc, o); },
  /**
   * Lightning. Vanilla lightning always hits for the same amount, so Empower, a sword and the like
   * add their extra on top to mobs right where it strikes.
   * @this {SpellCtx & Record<string, any>}
   */
  lightning(loc) {
    try { this.dim.spawnEntity("minecraft:lightning_bolt", loc); } catch { /* unloaded */ }
    if (this.power > 1) {
      const extra = 5 * (this.power - 1);
      this.later(1, () => {
        for (const e of this.mobsNear(loc, 2.5)) {
          try { e.applyDamage(extra, { cause: "lightning", damagingEntity: this.player }); } catch { /* immune */ }
        }
      });
    }
  },

  // ---- Spell building blocks (see projectile.js and fx.js) ----
  /** Fire a moving bolt. See projectile.js for the options. Returns a promise of what it hit. */
  /** @this {SpellCtx & Record<string, any>} */
  bolt(o = {}) { return launch(this, o); },
  /** Phase 5 (Ranger): shoot a real arrow (engine/arrows.js). o: { from, dir, speed, onMob(mob), onBlock(loc) }. */
  /** @this {SpellCtx & Record<string, any>} */
  shootArrow(o = {}) { return shootArrow(this, o); },
  /** 0.20.0: a 3D model (engine/models.js). o: { dir, yaw, scale, life }. With life it rises, holds and sinks by itself. */
  model(name, at, o = {}) { return spawnModel(this.dim, name, at, o); },
  /** 0.72.0: throw a hook on a chain at a mob: there after `out` ticks, then it stays in it until the mob is next to you, `ticks` at most. Looks only: ctx.reel pulls. */
  /** @this {SpellCtx & Record<string, any>} */
  throwHook(e, ticks = 14, out = 3) {
    let box, over = false;
    for (let t = 1; t <= ticks; t++) system.runTimeout(() => {
      if (over) return;
      const p = this.player, live = p.isValid && e.isValid && t < ticks, a = live ? V.up(p.location, 1) : undefined, way = live ? V.sub(V.up(e.location, 0.9), a) : undefined;
      if (!live || t > 4 && V.len(way) < 2) { over = true; box?.remove(); return; }
      const at = V.add(a, V.scale(way, Math.min(1, t / out)));
      if (t === 1) box = this.model("iron_hook", at, { dir: way, scale: 0.8 }); else box?.move(at, way);
      FX.chain(this.dim, a, at);
    }, t);
  },
  /**
   * Apply a spell's effects to one mob: { damage, cause?, burn, slow: [ticks, level], knock, up,
   * effects: [[name, ticks, level]...], pull, vs(mob, ctx) }. damage is scaled like hurt(); vs gives a multiplier for one mob. knock pushes it along `dir`,
   * pull drags it toward the caster. `el` ("fire", "frost"...) sets the damage type.
   * Hit runes (Ignite, Venom, Chain...) and seals with onSpellHit add their effects here.
   * @this {SpellCtx & Record<string, any>}
   */
  apply(e, hits, dir = this.dir, el) {
    if (!e?.isValid || !this.isFoe(e)) return 0;
    const m = this.mod ?? {};
    const name = this.el(typeof el === "string" ? el : el ? FX.elementName(el) : "arcane");
    el = FX.elementOf(name);
    let dealt = 0;
    // the Frost Warden set: a Mage's frost skills hit harder and slow for longer (trigger: a skill, not a seal or a trinket)
    const cold = name === "frost" && this.cls === "mage" && !!this.trigger, longer = cold ? bonusOf(this.player, "mage", "slow", 0) : 0;
    if (hits.damage) dealt = this.hurt(e, hits.damage * (hits.vs?.(e, this) ?? 1) * (cold ? bonusOf(this.player, "mage", "frost", 1) : 1), hits.cause && !m.element ? hits.cause : el.cause ?? "magic", name);
    if (!e.isValid) return dealt;
    if (hits.burn || m.ignite) this.burn(e, Math.max(hits.burn ?? 0, m.ignite ?? 0));
    if (hits.slow) this.effect(e, "slowness", hits.slow[0] + longer, hits.slow[1] ?? 0);
    if (m.frostbite) this.effect(e, "slowness", 80 + longer, 2);
    if (m.venom) this.effect(e, "poison", 100, 1);
    if (m.decay) this.effect(e, "wither", 100, 1);
    for (const [fx, t, lvl] of hits.effects ?? []) { this.effect(e, fx, t, lvl ?? 0); if (fx === "slowness" && lvl >= 6) this.corners(e, name); }
    if (m.mark) this.mark(e);
    // Pull (rune): toward the middle of the skill (dir points away from it), in place of the skill's own knock
    if (m.pull) this.push(e, V.scale(V.norm(V.flat(dir)), -Math.min(1.4, 0.35 + Math.hypot(dir.x, dir.z) * 0.22)), 0.2);
    const soft = m.sub ? 0.5 : 1, knock = m.pull ? 0 : (hits.knock ?? 0) * soft + (m.force ?? 0);   // a sub throws half as far
    if (knock || (hits.up && !m.pull)) { const f = V.flat(dir); this.push(e, V.scale(f, knock), Math.max((hits.up ?? 0) * soft, m.force ? 0.25 : 0)); }
    const pull = hits.pull ?? 0;
    if (pull) this.push(e, V.scale(V.flat(V.sub(this.player.location, e.location)), Math.min(1.6, pull * 0.12)), 0.2);
    // Runebound phase 4: element marks and reactions (elements.js). A Fighter's hit is heavy (it shatters Frozen).
    try { hitWithElement(this, e, name, dealt, this.cls === "fighter" || this.tool === "axe"); } catch (err) { console.warn(`[runebound] reaction: ${err}`); }
    runSeals(this.seals ?? [], "onSpellHit", this, e, name, hits);
    if (m.chain && !this.chained) this.chainFrom(e, hits, name, m.chain);
    if (m.detonate && !this.chained) {
      const at = V.up(e.location, 0.8);
      FX.ring(this.dim, at, el, { radius: 0.3, count: 24, speed: 6, size: 0.18, life: 0.4 });
      FX.burst(this.dim, at, el, { count: 16, speed: 4, size: 0.18, life: 0.4 });
      this.sound("random.explode", at, { volume: 0.4, pitch: 1.5 });
      const sub = this.with({ chained: true });
      for (const o of this.mobsNear(at, 2.5)) if (o.id !== e.id) sub.hurt(o, (hits.damage ?? 4) * 0.6, el.cause ?? "magic", name);
    }
    if (m.linger && !this.chained && !m._lingered) {
      m._lingered = true;
      const at = { ...e.location };
      this.later(11, () => this.with({ mod: { ...m, sure: true, runes: [], payback: 0 } }).zone(at, { radius: 2.5, seconds: 3, every: 12, element: name, hits: { damage: 2 } }));
    }
    runHook(this, "onHit", e, dealt, dir);
    return dealt;
  },
  /** Jump to `n` more mobs within 6 blocks, each taking 60%. */
  /** @this {SpellCtx & Record<string, any>} */
  chainFrom(first, hits, name, n) {
    const sub = this.with({ chained: true }), done = new Set([first.id]);
    let from = first;
    for (let k = 0; k < n; k++) {
      let next, best = Infinity;
      for (const o of this.mobsNear(from.location, 6)) if (!done.has(o.id)) { const d = V.dist(o.location, from.location); if (d < best) { best = d; next = o; } }
      if (!next) break;
      done.add(next.id);
      const a = V.up(from.location, 1), b = V.up(next.location, 1);
      this.later(k + 1, () => { this.streak(a, b, name, { step: 0.3, size: 0.12 }); this.burst(b, name, { count: 8, speed: 2 }); });
      sub.apply(next, { ...hits, damage: (hits.damage ?? 4) * 0.6, knock: 0, up: 0 }, V.sub(b, a), name);
      from = next;
    }
  },
  /**
   * A lasting area: every `every` ticks for `seconds`, applies `hits` to mobs within `radius` of `at`
   * and calls onPulse(ctx, at, mobs, pulse). Players get `allies` hits instead (heals).
   * @this {SpellCtx & Record<string, any>}
   */
  zone(at, o) {
    const r = this.area(o.radius ?? 3), every = o.every ?? 10, pulses = Math.max(1, Math.round(this.lasts((o.seconds ?? 3) * 20) / every));
    const name = this.el(o.element ?? "arcane"), sub = this.with({ chained: true, mod: { ...(this.mod ?? {}), _lingered: true } });
    if (o.model) this.model(o.model, at, { life: (pulses * every) / 20 + 0.5, scale: (o.modelScale ?? 1) * (r / (o.radius ?? 3)), yaw: Math.random() * 360 });
    for (let k = 0; k < pulses; k++) this.later(k * every + 1, () => {
      FX.ring(this.dim, V.up(at, 0.2), FX.elementOf(name), { radius: r * 0.9, count: Math.round(10 + r * 6), speed: 0.4, size: 0.14, life: every / 20 + 0.1 });
      if (o.look) o.look(sub, at, r, k);
      const mobs = this.mobsNear(at, r);
      if (o.hits) for (const e of mobs) sub.apply(e, o.hits, V.sub(e.location, at), name);
      if (o.allies) for (const p of this.playersNear(at, r)) o.allies(sub, p);
      if (o.onPulse) o.onPulse(sub, at, mobs, k);
    });
  },
  /**
   * 0.17.0: an aura that follows `who` (a player): every `every` ticks for `seconds`, calls
   * onPulse(ctx, at, mobs, k) with the mobs within `radius` of them. Return false from onPulse to end it early.
   * @this {SpellCtx & Record<string, any>}
   */
  aura(who, o) {
    const every = o.every ?? 10, pulses = Math.max(1, Math.round((o.seconds ?? 5) * 20 / every)), r = this.area(o.radius ?? 2);
    const sub = this.with({ chained: true });
    const pulse = (k) => {
      if (k >= pulses || !who?.isValid) return;
      const at = who.location;
      const mobs = this.mobsNear(at, r);
      let go = true;
      try { go = o.onPulse(sub, at, mobs, k) !== false; } catch (e) { console.warn(`[spellbook] aura: ${e}`); go = false; }
      if (go) this.later(every, () => pulse(k + 1));
    };
    this.later(1, () => pulse(0));
  },
  /** The players your skills help within `r` of `loc`: you and your party (party.js). */
  /** @this {SpellCtx & Record<string, any>} */
  playersNear(loc = this.center, r = 6) {
    let all; try { all = this.dim.getPlayers({ location: loc, maxDistance: r }); } catch { return [this.player]; }
    const ours = all.filter((p) => inPartyId(this.player, p.id)), s = st(this.player);
    if (ours.length < all.length && !partyOn(this.player) && !s.partyHint) { s.partyHint = true; notify(this.player, "§7To help players near you, turn on §bParty§7 in the Grimoire"); }   // once a visit
    return ours;
  },
  /** 0.17.0: the element's colours and sounds object (fx.js) for a name. */
  /** @this {SpellCtx & Record<string, any>} */
  fxEl(name) { return FX.elementOf(name); },
  /** 0.17.0: swing a sword pattern in front of you ("diagonal", "x", "combo", "thrust"... see looks.js). Returns its length in ticks. */
  /** @this {SpellCtx & Record<string, any>} */
  slash(element, kind = "sweep", reach = 4.5) { return slashFx(this, this.el(element), kind, reach); },
  /** A glowing dot in an element's colour. */
  /** @this {SpellCtx & Record<string, any>} */
  glow(loc, element, o) { FX.glow(this.dim, loc, FX.elementOf(element), o); },
  /** Sparks flying out of a point in an element's colour. */
  /** @this {SpellCtx & Record<string, any>} */
  burst(loc, element, o) { FX.burst(this.dim, loc, FX.elementOf(element), o); },
  /** A flat ring of sparks spreading out along the ground. */
  /** @this {SpellCtx & Record<string, any>} */
  wave(loc, element, o) { FX.ring(this.dim, loc, FX.elementOf(element), o); },
  /** Motes drifting upward (heals, buffs). */
  /** @this {SpellCtx & Record<string, any>} */
  rise(loc, element, o) { FX.rise(this.dim, loc, FX.elementOf(element), o); },
  /** Motes circling a point while climbing (whirlwinds, charging). */
  /** @this {SpellCtx & Record<string, any>} */
  swirl(loc, element, o) { FX.swirl(this.dim, loc, FX.elementOf(element), o); },
  /** Chunks thrown up that fall and bounce (earth, rock). */
  /** @this {SpellCtx & Record<string, any>} */
  debris(loc, element, o) { FX.debris(this.dim, loc, FX.elementOf(element), o); },
  /**
   * 0.18.0: a 3D spike ("ice" or "stone") that bursts out of the ground at `loc`, holds for about 2s, then sinks.
   * Only the look: damage stays with the spell. Sits on the ground surface (models.js groundAt: drops up to
   * 4 blocks to the ground, or climbs out if the spot is inside a block), so it never floats or starts buried.
   * 0.21.1: as it sinks back (about 2s in) it crumbles: ice shards and snow, or stone chips and dust.
   */
  spike(loc, kind = "ice") {
    const at = groundAt(this.dim, loc);
    try {
      this.dim.spawnEntity(`mcrpg:${kind}_spike`, at);
    } catch { /* unloaded or the entity is missing */ }
    const el = kind === "ice" ? "frost" : "earth";
    this.later(41, () => {
      const low = { x: at.x, y: at.y + 0.3, z: at.z };
      if (kind === "ice") { FX.shard(this.dim, low, FX.elementOf(el), { count: 6, speed: 2.5, size: 0.1 }); FX.smoke(this.dim, low, FX.elementOf(el), { count: 3, color: [0.85, 0.93, 1], speed: 0.8, size: 0.14 }); }
      else { FX.debris(this.dim, low, FX.elementOf(el), { count: 8, speed: 3, size: 0.07 }); FX.smoke(this.dim, low, FX.elementOf(el), { count: 3, color: [0.55, 0.47, 0.4], speed: 0.8, size: 0.16 }); }
    });
    if (kind === "ice") { FX.shard(this.dim, { x: at.x, y: at.y + 0.4, z: at.z }, FX.elementOf(el), { count: 10, speed: 4.5 }); this.sound("random.glass", at, { volume: 0.4, pitch: 1.4 }); }
    else { FX.debris(this.dim, { x: at.x, y: at.y + 0.2, z: at.z }, FX.elementOf(el), { count: 12, speed: 5 }); FX.smoke(this.dim, { x: at.x, y: at.y + 0.2, z: at.z }, FX.elementOf(el), { count: 4, color: [0.55, 0.47, 0.4], speed: 1.5 }); this.sound("dig.stone", at, { volume: 0.7, pitch: 0.7 }); }
  },
  smoke(loc, element, o) { FX.smoke(this.dim, loc, FX.elementOf(element), o); },
  arrow(loc, element, o) { FX.arrow(this.dim, loc, FX.elementOf(element), o); },
  shard(loc, element, o) { FX.shard(this.dim, loc, FX.elementOf(element), o); },
  /** A line of glowing dots from a to b (teleports, beams). */
  /** @this {SpellCtx & Record<string, any>} */
  streak(a, b, element, o = {}) {
    const d = V.dist(a, b), dir = V.norm(V.sub(b, a)), el = FX.elementOf(element);
    for (let t = 0; t <= d; t += o.step ?? 0.4) FX.glow(this.dim, V.add(a, V.scale(dir, t)), el, { which: "trail", size: 0.16, life: 0.35, ...o });
  },
  /** An element's cast or hit sound ("cast" | "hit"), with a little random pitch. */
  /** @this {SpellCtx & Record<string, any>} */
  elementSound(element, which = "hit", loc = this.center) { FX.sound(this.dim, FX.elementOf(element)[which], loc); },
  /** Shake the caster's camera a little. */
  /** @this {SpellCtx & Record<string, any>} */
  shake(intensity, seconds) { FX.shake(this.player, intensity, seconds); },
  /** @this {SpellCtx & Record<string, any>} */
  notify(text) { notify(this.player, text); },
  /** It can't: a sound and a puff, no words (refuse.js). A sub that can't says nothing. */
  /** @this {SpellCtx & Record<string, any>} */
  refuse(why, at) { if (!this.mod?.sub) refuse(this.player, why, at); },

  // ---- Timing ----
  /** @this {SpellCtx & Record<string, any>} */
  later(ticks, fn) { system.runTimeout(() => { if (this.player.isValid) fn(); }, ticks); },
  /** Run fn(target, ctx) the next time this player hits a mob within `ticks`. */
  /** @this {SpellCtx & Record<string, any>} */
  onNextHit(ticks, fn) { st(this.player).nextHit.push({ until: this.now + ticks, fn, ctx: this }); },
  /** Runebound: XP for doing the class's job in a fight (levels.js). */
  /** @this {SpellCtx & Record<string, any>} */
  jobXp(n) { jobXp(this.player, n); },
  /** Phase 5 (Vanguard): taunt a mob for `ticks`: it goes for you (taunt.js), and Rogues hit it harder. */
  taunt(e, ticks = 200) {
    if (e.nobody) return;
    if (this.mod?.sub) ticks /= 2;
    tauntMob(e, ticks, this.player);
    if (isPlayer(e) || !bonusOf(this.player, "vanguard", "weaken", false)) return;
    topUp(e, "weakness", ticks, true);   // the Castle set, for as long as the taunt: looked at again in case a stun's stronger Weakness replaced it and ended
    for (let t = 40; t < ticks; t += 40) this.later(t, () => topUp(e, "weakness", ticks - t, true));
  },
  /** Phase 5 (Rogue): combo points. */
  combo() { return comboPoints(this.player); },
  addCombo(n = 1) { const c = addCombo(this.player, n); notify(this.player, `Combo ${comboText(c)}`, 30); return c; },
  /** Use them all up. A finisher that's a sub counts them all too, does half as much with them, and leaves you half of them. */
  spendCombo() { const n = spendCombo(this.player); if (this.mod?.sub && n > 1) addCombo(this.player, Math.floor(n / 2)); return n; },
  /** The caster's per-player state (state.js). */
  state() { return st(this.player); },
  /** Run fn(ctx) the next time this player lands within `ticks`. */
  /** @this {SpellCtx & Record<string, any>} */
  onNextLanding(ticks, fn) { st(this.player).nextLanding.push({ until: this.now + ticks, fn, ctx: this }); },
  /**
   * Charge a spell: the player must stand still and not get hurt for `ticks`.
   * { ticks, every?, label?, onTick?(ctx, ticksLeft), onDone(ctx), onCancel?(ctx) }
   */
  /** @this {SpellCtx & Record<string, any>} */
  channel(opts) {
    st(this.player).channel = { ...opts, ctx: this, start: this.now, end: this.now + opts.ticks, loc: this.player.location };
  },
};

Object.defineProperties(Ctx, Object.getOwnPropertyDescriptors(kit));   // skill_kit.js: foe, stun, line, healFall...

/**
 * Build the ctx for a cast. extra may hold `seals` (ids in effect from held and worn gear) and `wand` (a WANDS entry),
 * which change power, range, element bonuses and the like.
 */
export function makeCtx(player, tool, extra = {}) {
  const t = TOOLS[tool], w = extra.wand ?? {};
  const ctx = Object.assign(Object.create(Ctx), {
    player, tool, dim: player.dimension,
    origin: player.getHeadLocation(), dir: player.getViewDirection(), center: player.location,
    power: t.power * (w.power ?? 1), range: w.range ?? t.range, fromImpact: false, homing: w.homing ?? 0,
    mod: {}, dmgMult: 1, elemMult: { ...(w.elemMult ?? {}) }, leech: w.leech ?? 0, siphon: 0, killMana: 0,
    lowHpMult: 1, speedMult: w.speedMult ?? 1, areaMult: w.areaMult ?? 1, healMult: w.healMult ?? 1, undeadMult: w.undeadMult ?? 2,
    seals: [],
  }, extra);
  // Runebound: each mastery point of the class casting adds 1% damage.
  if (ctx.cls) ctx.power *= 1 + 0.01 * masteryOf(player, ctx.cls);
  for (const def of (ctx.seals ?? []).map(get).filter(Boolean)) {
    ctx.dmgMult *= def.damageMult ?? 1;
    for (const [k, v] of Object.entries(def.elemMult ?? {})) ctx.elemMult[k] = (ctx.elemMult[k] ?? 1) * v;
    ctx.leech += def.leech ?? 0;
    ctx.killMana += def.killMana ?? 0;
    ctx.lowHpMult *= def.lowHpMult ?? 1;
  }
  return ctx;
}
