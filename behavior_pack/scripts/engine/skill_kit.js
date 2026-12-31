// Small building blocks the skills share since 0.26.0. They're part of ctx (api.js adds them), so a skill calls them as ctx.foe(4).
import { ItemStack, system } from "@minecraft/server";
import { fillShare, getRes, inFrenzy, moreFrenzy, onHurtBy, resMax, startFrenzy } from "./classes.js";
import { equippedGear } from "./gear.js";
import { get } from "./registry.js";
import { pocketOf } from "./pockets.js";
import * as V from "./vec.js";
import { topUp } from "./armor_sets.js";
import { countTrophy, trophyKills } from "./trophy.js";
import { st } from "./state.js";
import { groundAt, open } from "./models.js";
import { marksOf } from "./elements.js";
import { bagDrops } from "./drops.js";
import { giveBack, noteHit, takeHealth } from "./hits.js";
import { isAsleep, sleepMob, still } from "./sleep.js";
import { eagleEye, huntMark, tipArrows, tipsLeft } from "./hunter.js";
import { quickTempo, startSymphony } from "./songs.js";
import { bleedLeft, callBack, chainSouls, eachHit, expose, fallenNear, forgetFallen, guardFriend, guardNext, guarding, nextHurt, onBeat, onDealt, onDeath, onEachKill, onSwing, startBeat, startBleed, thorns, waiting } from "./moments.js";
import { overbind, posted, release, sendToPost, spotNear, summonGuest, unpost } from "./summons.js";
import { crumbleIn, raise as raiseRisen, release as sendRisenAway } from "./necro.js";

const BAD_EFFECTS = ["poison", "fatal_poison", "wither", "weakness", "slowness", "blindness", "darkness", "nausea", "hunger", "mining_fatigue", "levitation", "infested", "oozing", "weaving", "wind_charged"];
/** Shots a Mage can turn back (Spell Mirror). */
const SHOTS = new Set(["arrow", "small_fireball", "fireball", "wither_skull", "wither_skull_dangerous", "llama_spit", "snowball", "shulker_bullet", "thrown_trident", "breeze_wind_charge_projectile", "splash_potion"].map((x) => `minecraft:${x}`).concat("mcrpg:fireball"));
const NORMALS = { Up: { x: 0, y: 1, z: 0 }, Down: { x: 0, y: -1, z: 0 }, North: { x: 0, y: 0, z: -1 }, South: { x: 0, y: 0, z: 1 }, East: { x: 1, y: 0, z: 0 }, West: { x: -1, y: 0, z: 0 } };

/** @type {Record<string, any> & ThisType<any>} */
export const kit = {
  // ---- What set the skill off: ctx.trigger is the trigger's id ("use", "hit_mob", "hurt", "land", "kill"...), ctx.event what came with it:
  // { mob } for Hit a mob and Arrow hits, { by, damage } for Get hurt, { fell } for Land, { loc, typeId } for Kill a mob.
  /**
   * The mob this skill is for: the one you just hit, the one that just hurt you, the one near an On Hit point, else the one you
   * look at within `range` (minDot: how close to the middle of your view). Never your own pets and minions.
   */
  foe(range = 4, minDot = 0.6) {
    const fine = (e) => e?.isValid && this.isFoe(e);
    if (this.fromImpact) return this.nearest(3);
    if (fine(this.event?.mob)) return this.event.mob;
    if (fine(this.event?.by) && V.dist(this.event.by.location, this.player.location) <= range + 0.5) return this.event.by;
    const seen = this.ray(range).entity;
    return fine(seen) ? seen : this.nearestInFront(range, minDot);
  },
  /** The mob this skill is for, or nobody(): John, Dec 30: "those spells should activate regardless". */
  target(range = 4, minDot = 0.6) { return this.foe(range, minDot) ?? this.nobody(range); },
  /**
   * What stands in for a mob where there is none, so a skill's sounds and particles play there: right in front of you, or where you look for one that
   * reaches farther. It's gone after two seconds and nothing can be done to it. A skill gives no points, XP or bar for it (e.nobody).
   */
  nobody(range = 4) {
    const until = this.now + 40, dir = this.dir, hit = range > 5 ? this.ray(range) : this.ray(2.5);
    let at = this.center;
    if (!this.fromImpact) {
      at = hit.face === "Up" ? hit.point : V.up(V.sub(hit.point, V.scale(dir, hit.block ? 0.5 : 0)), -1);
      if (range > 5) { const g = groundAt(this.dim, at); if (at.y - g.y <= 3) at = g; }
    }
    return { nobody: true, id: "nobody", typeId: "mcrpg:nobody", dimension: this.dim, location: { ...at }, get isValid() { return system.currentTick < until; },
      getComponent() {}, getEffect() {}, addEffect() {}, addTag() {}, hasTag: () => false, matches: () => false, teleport() {},
      getViewDirection: () => dir, getHeadLocation: () => V.up(at, 1.6) };
  },
  /** Who hurt you, for skills made for Get hurt: that mob wherever it stands, or on another trigger the one you'd aim at. */
  attacker(range = 4) { const by = this.event?.by; return by?.isValid && this.isFoe(by) ? by : this.foe(range, 0.5); },
  /** How many blocks you fell just before this: on Land its own fall, elsewhere one that ended in the last 3 seconds, or 0. */
  get fell() { const f = st(this.player).fell; return this.event?.fell ?? (f && this.now - f.at <= 60 ? f.n : 0); },
  /** Give back what the fall that just ended took from you (its damage can come a moment before or after the landing). */
  healFall(who = this.player) {
    const s = st(who);
    const back = () => {
      const f = s.fallHurt;
      if (!f || f.back || this.now - f.at > 8) return false;
      f.back = true;
      this.heal(who, f.n);
      this.rise(who.location, "gold", { count: 10, radius: 0.5, size: 0.12, life: 0.7, color: [1, 0.35, 0.4] });
      return true;
    };
    if (!back()) for (const t of [1, 3]) this.later(t, back);
  },
  /**
   * For skills made for Land: on Land the fall that just ended is healed back; on another trigger it waits, and the next fall within
   * `ticks` is. (A fall that kills you still does: scripts only hear of it afterwards.) Returns true if it healed one now.
   */
  softLanding(ticks = 200, who = this.player) {
    const s = st(who), f = s.fallHurt;
    if (this.trigger === "land" || (f && !f.back && this.now - f.at <= 8)) { this.healFall(who); return true; }
    s.soft = { until: this.now + this.lasts(ticks), ctx: this };
    return false;
  },
  /** Your last kill, if it's under `ticks` old and no skill fed on it yet: { loc, typeId }. useKill() feeds on it. A main scroll and its subs share one. */
  freshKill(ticks = 100) { const k = st(this.player).freshKill; return k && (!k.used || k.used === this.prices) && this.now - k.at <= ticks ? k : undefined; },
  useKill() { const k = st(this.player).freshKill; if (k) k.used = this.prices ?? true; },

  // ---- Doing things to a mob
  /** It can't move, hit or shoot for `ticks`, with stars going round over its head. */
  stun(e, ticks) {
    if (!e?.isValid || e.nobody) return;
    this.effect(e, "slowness", ticks, 6); this.effect(e, "weakness", ticks, 255);
    const end = this.lasts(ticks);
    still(e, end);
    for (let t = 1; t < end; t += 8) this.later(t, () => { if (e.isValid) this.swirl(V.up(e.location, this.headOf(e)), "gold", { radius: 0.4, count: 5, speed: 2, size: 0.11, life: 0.45, gravity: 0 }); });
  },
  /** About how high its head is (a mob without head height: 2). */
  headOf(e) { try { return Math.max(0.8, e.getHeadLocation().y - e.location.y + 0.5); } catch { return 2; } },
  /** Asleep for `ticks`, or until something hurts it (sleep.js). Bosses don't. */
  sleep(e, ticks) { return sleepMob(e, this.lasts(ticks)); },
  /** Give the player back `hp` of their own health. It isn't healing: no Faith, no healing bonuses, no class XP. */
  mend(hp) { giveBack(this.player, hp); },
  /** What a mob's drops (and what it drops within `ticks`) go in the player's bag for (drops.js). */
  bagDrops(mob) { bagDrops(this.player, mob); },
  /** Has it Slowness? */
  slowed(e) { try { return !!e.getEffect("slowness"); } catch { return false; } },
  /** Drag it to your feet: a tug, and another one if it's still far. */
  reel(e) {
    const tug = (k) => {
      if (!e.isValid) return;
      const d = V.sub(this.player.location, e.location), far = Math.hypot(d.x, d.z);
      if (far > 2.2) this.push(e, V.scale(V.flat(d), Math.min(2.6, 0.3 + far * 0.2) * k), 0.32);
    };
    tug(1); this.later(9, () => tug(0.8));
  },
  /** You lose `hp` health of your own (half as a sub), never your last. It doesn't count as getting hurt. */
  payHealth(hp) {
    if (this.mod?.sub) hp /= 2;
    const h = this.player.getComponent("minecraft:health");
    if (!h || h.currentValue <= hp) return;
    st(this.player).selfHurtUntil = this.now + 1;
    h.setCurrentValue(h.currentValue - hp);
  },
  /** Take every bad effect off someone and put out their fire. Returns how many there were. */
  cure(e) {
    let n = 0;
    for (const id of BAD_EFFECTS) { try { if (e.getEffect(id)) { e.removeEffect(id); n++; } } catch { /* the game doesn't know it */ } }
    try { if (e.getComponent("minecraft:onfire")) { e.extinguishFire(false); n++; } } catch { /* ignore */ }
    return n;
  },

  isAsleep(e) { return e?.isValid && isAsleep(e); },
  /** Skills that work on a mob only once in a while: remember(key, mob), then recently(key, mob, ticks). */
  remember(key, e) { const m = (st(this.player).seen ??= new Map()); m.set(`${key} ${e.id}`, this.now); if (m.size > 60) m.delete(m.keys().next().value); },
  recently(key, e, ticks) { return !!e && this.now - (st(this.player).seen?.get(`${key} ${e.id}`) ?? -99999) < ticks; },
  near(e, r) { try { return V.dist(e.location, this.player.location) <= r; } catch { return false; } },

  // ---- Waiting for something (moments.js)
  /** fn(mob, ctx) on each melee hit of yours for `ticks`. The same `key` again starts over. */
  onEachHit(key, ticks, fn) { eachHit(this.player, key, ticks, fn, this); },
  /** fn({ by, damage }, ctx) the next time a mob hurts you within `ticks`. */
  onNextHurt(key, ticks, fn) { nextHurt(this.player, key, ticks, fn, this); },
  /** Ticks left on one of those: stillOn("eachHit", key) or stillOn("nextHurt", key). */
  stillOn(kind, key) { return waiting(this.player, kind, key); },
  /** fn(where, ctx) if this mob dies within `ticks`. */
  onDeath(e, ticks, fn) { onDeath(e, ticks, fn, this); },
  /** The Metronome: a beat every second for `ticks`. */
  startBeat(ticks) { startBeat(this.player, ticks); },
  onBeat() { return onBeat(this.player); },
  /** Is the Metronome still going? */
  beating() { const b = st(this.player).beat; return !!b && b.until > this.now + 10; },
  /** When this player was last in a fight (a tick). */
  lastFight(p) { return st(p).lastCombat ?? -99999; },
  /** Your bar and your health: { have, max }. */
  resource() { return { have: getRes(this.player, this.cls), max: resMax(this.player, this.cls) }; },
  healthOf(e = this.player) { try { const h = e.getComponent("minecraft:health"); return { have: h.currentValue, max: h.effectiveMax || 20 }; } catch { return { have: 0, max: 20 }; } },
  /** What the Rogue finds in this mob's pockets (pockets.js), and putting an item in your bag (on the ground if it's full). */
  pocketOf(e) { return pocketOf(e); },
  give(typeId, count = 1) {
    try {
      const rest = this.player.getComponent("minecraft:inventory").container.addItem(new ItemStack(typeId, count));
      if (rest) this.dim.spawnItem(rest, this.player.location);
    } catch (e) { console.warn(`[runebound] give ${typeId}: ${e}`); }
  },
  /** Your health, 0 to 1. */
  healthShare(e = this.player) { try { const h = e.getComponent("minecraft:health"); return h.currentValue / (h.effectiveMax || 1); } catch { return 1; } },
  /** Did you press for this skill, or did it go off by itself (Hit a mob, Arrow hits, armor)? */
  get pressed() { return ["use", "use_sneak", "hold", "draw", "draw_sneak", "bolt"].includes(this.trigger); },

  /** You pressed for it, so it goes off whatever is there. Not behind a main scroll: a sub with nothing to do gives its price back (cast.js). */
  get regardless() { return this.pressed && !this.fromImpact; },

  // ---- 0.28.0
  /** Skills that save you (Low health): pressed or at low health they always work; set off by anything else they wait until you're under half health. */
  get inTrouble() { return this.pressed || this.trigger === "low_hp" || this.healthShare() < 0.5; },
  /** fn(k) every `every` ticks for `ticks`. While it runs, the same key again adds its time and takes over (so does Twin's copy). */
  during(key, ticks, every, fn) {
    const all = (st(this.player).during ??= {}), left = this.running(key), me = all[key] = { until: this.now + left + ticks };
    const n = Math.max(1, Math.round((left + ticks) / every));
    for (let k = 0; k < n; k++) this.later(k * every + 1, () => { if (all[key] === me) fn(k); });
  },
  /** Ticks left of one of those. */
  running(key) { return Math.max(0, (st(this.player).during?.[key]?.until ?? 0) - this.now); },
  /** Damage that comes again and again from one skill: always counts, sets off no reactions. */
  ticking() { return this.sure().with({ chained: true }); },
  /** fn(mob, damage, ctx, plain) each time you hurt a mob. plain: without a skill's growth. */
  onDealt(key, ticks, fn) { onDealt(this.player, key, ticks, fn, this); },
  /** It takes `more` (0.25 = 25%) extra damage from everyone. */
  expose(e, ticks, more) { expose(e, this.lasts(ticks), more); },
  /** Hits in a row on this mob, each within 3 seconds of the last. */
  hitsOn(e) { const h = st(this.player).same; return h && e && h.id === e.id && this.now - h.at <= 60 ? h.n : 0; },
  forgetHits() { st(this.player).same = undefined; },
  guardNext(ticks, fn) { guardNext(this.player, ticks, fn, this); },
  guarding() { return guarding(this.player); },
  guardFriend(friend, ticks, fn) { guardFriend(this.player, friend, ticks, fn, this); },
  /** You take `damage` in a friend's place: from your health, never your last, and it fills your bar like a hit. */
  takeFor(damage) {
    const h = this.player.getComponent("minecraft:health");
    if (h) h.setCurrentValue(Math.max(1, h.currentValue - damage));
    onHurtBy(this.player, damage);
  },
  thorns(who, ticks, fn) { thorns(who, ticks, fn, this); },
  /** It bleeds: `hp` health a second, `n` times. */
  bleed(e, n, hp = 1) {
    if (e.nobody) return;
    const tick = this.ticking(), times = Math.max(1, Math.round(this.lasts(n * 20) / 20)), b = startBleed(e, times * hp, times * 20);
    for (let k = 1; k <= times; k++) this.later(k * 20, () => {
      if (!e.isValid || b.left <= 0) return;   // Open Wounds took the rest
      b.left -= hp;
      tick.hurt(e, hp, "entityAttack", "steel");
      this.burst(V.up(e.location, 1), "fire", { count: 5, speed: 1.2, size: 0.09, life: 0.3, color: [0.7, 0.05, 0.05] });
    });
  },
  /** What a mob still has to bleed, in health; with `take` it stops bleeding (Open Wounds). */
  bleedLeft(e, take = false) { return bleedLeft(e, take); },
  /** How many bad effects a mob has (fire is one). */
  badOn(e) {
    let n = 0;
    for (const id of BAD_EFFECTS) { try { if (e.getEffect(id)) n++; } catch { /* the game doesn't know it */ } }
    try { if (e.getComponent("minecraft:onfire")) n++; } catch { /* ignore */ }
    return n;
  },
  isFrozen(e) { return marksOf(e).has("frozen"); },
  /** Make `by` the one who hurt `e`: a mob that fights back goes for it (Dissonance). */
  blame(e, damage, by) {
    const at = { ...e.location };
    noteHit(e);
    try { e.applyDamage(damage * this.power * (this.dmgMult ?? 1), { cause: "entityAttack", damagingEntity: by }); } catch { return; }
    this.burst(V.up(at, 1), "arcane", { count: 6, speed: 2.5, size: 0.12 });
  },
  /** The living thing nearest to you that means you harm: the one that hurt you, else the closest mob. */
  threat(r = 12) { const by = this.event?.by; return by?.isValid && this.isFoe(by) ? by : this.mobsNear(this.player.location, r).sort((a, b) => V.dist(a.location, this.player.location) - V.dist(b.location, this.player.location))[0]; },
  /** Jump `far` blocks through the air away from `e` (or backward), to the open side if a wall is in the way. Returns where from. */
  slipAway(far, e) {
    const from = { ...this.player.location }, d = e ? V.sub(from, e.location) : V.scale(this.flatDir, -1), away = V.norm(V.flat(Math.hypot(d.x, d.z) > 0.2 ? d : V.scale(this.flatDir, -1)));
    let best, long = 0;
    for (const deg of [0, 35, -35, 70, -70]) {
      const dir = V.rotY(away, deg); let end, n = 0;
      for (let k = 1; k <= far; k++) {
        const at = this.standAt(this.groundAt(V.add(from, V.scale(dir, k)))), under = this.block(V.up(at, -1));
        if (!this.roomAt(at) || Math.abs(at.y - from.y) > k * 0.8 + 1.1) break;
        if (under && !open(under) && !under.isLiquid) { end = at; n = k; }   // never out over a drop, water or lava
      }
      if (n > long + 1) { best = end; long = n; }
      if (long >= far) break;
    }
    if (!best) return undefined;
    this.teleport(best);
    return { from, to: best };
  },
  /**
   * Up into the air, then down again, to the spot you look at if `range` is given: slam(at) where you land. The fall itself doesn't hurt you.
   * up: how hard you jump (1 is about 6 blocks, 1.35 about 10); top: the tick you start to come down.
   */
  leap({ up, top, range = 0, slam }) {
    const l = this.landLater(), p = this.player;
    let done = false;
    const land = () => {
      if (done) return;
      done = true;
      this.later(3, () => { try { p.removeEffect("resistance"); } catch { /* none */ } });
      l.land(slam({ ...p.location })); l.done();
    };
    this.push(p, V.scale(this.moving({ x: 0, y: 0, z: 0 }), 0.3), up);
    this.later(top, () => {
      if (done) return;
      try { p.addEffect("resistance", 50, { amplifier: 4, showParticles: false }); } catch { /* left */ }   // no fall damage
      const from = p.location, look = p.getViewDirection();
      let to = this.ray(range + 14, p.getHeadLocation(), look).point, d = V.sub(to, from), far = Math.hypot(d.x, d.z);
      const max = range * (this.mod.rangeMult ?? 1);
      if (far > max) { d = V.scale(d, max / far); far = max; }
      this.push(p, far > 0.3 ? V.scale(V.flat(d), Math.min(2.6, far / 5)) : { x: 0, y: 0, z: 0 }, -1.1);
    });
    for (let t = 5; t <= top + 45; t++) this.later(t, () => { if (t === top + 45 || p.isOnGround) land(); });
    return l.promise;
  },
  /** Pulled through the air to a spot (Grapple Bolt), and no fall damage from it. */
  flyTo(to) {
    const p = this.player;
    this.softLanding(100);
    const tug = (k) => {
      const d = V.sub(to, p.location), far = Math.hypot(d.x, d.z);
      if (k > 16 || (far < 1.8 && d.y < 1)) return;
      this.push(p, V.scale(far > 0.2 ? V.flat(d) : { x: 0, y: 0, z: 0 }, Math.min(1.7, 0.2 + far * 0.13)), d.y > 0.5 ? Math.min(0.95, 0.28 + d.y * 0.07) : 0.12);
      this.later(3, () => tug(k + 1));
    };
    tug(0);
  },
  tipArrows(n, ticks, fn) { tipArrows(this.player, n, ticks, fn, this); },
  tipsLeft() { return tipsLeft(this.player); },
  /** Your songs cost nothing for `ticks`. */
  songsFree(ticks) { st(this.player).songsFree = this.now + ticks; },
  /** A minion that locks no mana and leaves after `ticks`. */
  guest(type, ticks, at = spotNear(this.player)) {
    const m = this.mod ?? {};
    return summonGuest(this.player, type, at, ticks, this.wand ?? {}, { dmg: m.minionDmg ?? 1, lifebond: !!m.lifebond });
  },
  overbind(ticks) { overbind(this.player, ticks); },
  overbinding() { return !!st(this.player).overbind; },
  /** A risen twice as strong that takes two places. */
  champion(type, at) { const m = this.mod ?? {}; return this.stay(raiseRisen(this.player, type, at, this.dim, { champion: true, dmg: m.minionDmg ?? 1, lasting: !!m.lasting, lifebond: !!m.lifebond })); },
  /** One of your risen goes back to the ground: true if it did. */
  crumble(m) { return sendRisenAway(this.player, m.id); },
  /** Lifelink: for `ticks`, half of what a skill heals on you also heals `friend`; with nobody, healing on you does 25% more. */
  linkTo(friend, ticks) { st(this.player).link = { to: friend, until: this.now + ticks }; },
  linkMult(e) { const l = e?.typeId === "minecraft:player" && st(e).link; return l && l.until >= this.now && !l.to ? 1.25 : 1; },
  linkedHeal(e, give) {
    const l = e?.typeId === "minecraft:player" && !this.linking && st(e).link;
    if (!l || l.until < this.now || !l.to?.isValid || l.to.id === e.id) return;
    const h = l.to.getComponent("minecraft:health");
    if (!h || h.currentValue >= h.effectiveMax) return;
    h.setCurrentValue(Math.min(h.effectiveMax, h.currentValue + give / 2));
    this.streak(V.up(e.location, 1), V.up(l.to.location, 1), "gold", { step: 0.35, size: 0.12 });
    this.rise(l.to.location, "holy", { count: 8, radius: 0.5, size: 0.12, life: 0.8 });
  },

  // ---- 0.65.0, for seals
  /** A share of your whole bar back, whatever your class. */
  fillBar(share) { fillShare(this.player, share); },
  /** An effect on yourself for a moment at a time: it never replaces a stronger or longer one. */
  topUp(effect, ticks) { topUp(this.player, effect, ticks); },
  /** On your way down, or just landed (the landing can be seen a tick or two before the hit). */
  get falling() { const s = st(this.player); return s.airborne ? s.peakY - this.player.location.y > 0.3 : !!s.fell && this.now - s.fell.at <= 3; },
  /** Trophy: the kills this weapon has counted, and one more (trophy.js). */
  trophyKills() { return trophyKills(this.player); },
  countTrophy() { return countTrophy(this.player); },

  // ---- 0.39.0
  /** The Barbarian's bar is full at once, and Frenzy starts. */
  frenzy() { this.gain(100); startFrenzy(this.player); },
  /** Is this one of the big ones, that can't be held, thrown or finished off? */
  isBoss(e) { return /wither$|ender_dragon|warden|elder_guardian/.test(e?.typeId ?? ""); },
  /** The last hit you took, within `ticks`: what set the skill off, or the one before it. { by, damage } or undefined. */
  lastBlow(ticks = 60) {
    if (this.event?.damage != null) return this.event;
    const t = st(this.player).taken?.at(-1);
    return t && this.now - t.at <= ticks ? { damage: t.n } : undefined;
  },
  /** Something on you that lasts until a tick, read by the engine: "surge", "battleFocus", "oath". */
  turnOn(key, ticks) { st(this.player)[key] = this.now + ticks; },
  isOn(key) { return (st(this.player)[key] ?? 0) > this.now; },
  /** For `ticks`, this mob can't see you coming: every hit of yours counts as from behind. */
  markBack(e, ticks) { if (!e.nobody) st(this.player).deathMark = { id: e.id, until: this.now + ticks }; },
  /** Class bars fill `mult` times as fast for a moment (Song of Focus). */
  fillFaster(p, mult, ticks) { st(p).songFocus = { mult, until: this.now + ticks }; },
  chainSouls(mobs, ticks, share) { if (mobs.length > 1) chainSouls(mobs, ticks, share, this); },
  /** The player who died near `at` last, in the last 30 seconds. */
  fallenNear(at, r) { return fallenNear(this.dim, at, r, (id) => this.isAllyId(id)); },
  /**
   * Bring them back to where they fell, with `share` of their health. If they haven't pressed Respawn yet it happens when they do.
   * then(player) runs once they stand there.
   */
  raiseUp(f, share, then) {
    const back = (p) => {
      p.teleport(f.loc, { dimension: f.dim });
      const h = p.getComponent("minecraft:health");
      if (h) h.setCurrentValue(Math.max(1, h.effectiveMax * share));
      then(p);
    };
    const p = this.dim.getPlayers().find((x) => x.id === f.id && this.healthOf(x).have > 0);
    if (p) { forgetFallen(f.id); back(p); return true; }
    callBack(f, back);
    return false;
  },
  /** Arrows, fireballs and the like in the air within `r` blocks of `at` that aren't yours: [{ e, by, v }]. */
  shotsNear(at, r) {
    const out = [];
    let near = []; try { near = this.dim.getEntities({ location: at, maxDistance: r, excludeFamilies: ["monster", "animal", "player"] }); } catch { return out; }
    for (const e of near) {
      if (!SHOTS.has(e.typeId)) continue;
      try {
        const v = e.getVelocity(), by = e.getComponent("minecraft:projectile")?.owner;
        if (V.len(v) < 0.1 || by?.id === this.player.id || (by && !this.isFoe(by))) continue;   // stuck in the ground, or a friend's
        out.push({ e, by, v });
      } catch { /* it just hit something */ }
    }
    return out;
  },
  /** Send a shot back to whoever shot it. It's yours now. */
  sendBack({ e, by, v }) {
    try {
      const p = e.getComponent("minecraft:projectile"), to = by?.isValid ? V.norm(V.sub(V.up(by.location, 1.1), e.location)) : V.scale(V.norm(v), -1);
      p.owner = this.player;
      p.shoot(V.scale(to, Math.max(1.2, V.len(v))), { uncertainty: 0 });
      return true;
    } catch { return false; }
  },
  /** An arrow that isn't stopped by the ones before it: straight at where you look now. */
  quickArrow(o = {}) {
    if (this.fromImpact) { const e = this.nearest(8); return this.shootArrow({ ...o, dir: e ? V.norm(V.sub(V.up(e.location, 0.9), this.origin)) : this.dir }); }   // a sub's come from where the main scroll landed
    const p = this.player, dir = p.getViewDirection(); return this.shootArrow({ from: V.add(p.getHeadLocation(), V.scale(dir, 0.8)), dir, ...o });
  },
  /** It turns round and round where it stands (Puppet Dance). */
  twirl(e, ticks) {
    if (e.typeId === "minecraft:player") return;   // it would spin their camera
    const at = { ...e.location };
    for (let t = 0; t < ticks; t += 2) this.later(t + 1, () => { if (e.isValid) { try { e.teleport({ ...at, y: e.location.y }, { rotation: { x: 0, y: (t * 24) % 360 - 180 } }); } catch { /* gone */ } } });
  },

  // ---- 0.44.0
  /** fn(mob, damage, ctx) each time a swing of your weapon hurts a mob (a skill's damage doesn't count). */
  onSwing(key, ticks, fn) { onSwing(this.player, key, ticks, fn, this); },
  /** fn(where, ctx) each time you kill a mob. */
  onEachKill(key, ticks, fn) { onEachKill(this.player, key, ticks, fn, this); },
  /** Exactly this much more health off a mob: a share of a hit that already counted your bonuses. */
  addTo(e, hp) { if (this.isFoe(e)) takeHealth(e, hp, { quiet: true, cause: "entityAttack", damagingEntity: this.player }, () => this.onKill(e)); },
  /** Frenzy: `ticks` more of it, and how many are left. */
  moreFrenzy(ticks) { moreFrenzy(this.player, ticks); },
  frenzyLeft() { return inFrenzy(this.player) ? st(this.player).frenzyUntil - this.now : 0; },
  /** Avenging Light: half of what holy damage took heals whoever of you is hurt most. It gives no Faith. */
  avenge(e, dealt) {
    const who = this.playersNear(this.player.location, 12).map((p) => ({ p, h: this.healthOf(p) })).filter((x) => x.h.have > 0 && x.h.have < x.h.max).sort((a, b) => a.h.have / a.h.max - b.h.have / b.h.max)[0];
    if (!who) return;
    try { who.p.getComponent("minecraft:health").setCurrentValue(Math.min(who.h.max, who.h.have + dealt / 2)); } catch { return; }
    try { this.streak(V.up(e.location, 1), V.up(who.p.location, 1), "gold", { step: 0.4, size: 0.15 }); } catch { /* it's gone */ }
    this.rise(who.p.location, "holy", { count: 8, radius: 0.5, size: 0.13, life: 0.8 });
  },
  /** The songs on the instrument in your hand, and the ones playing. */
  songsHere() {
    const hand = equippedGear(this.player).find((g) => g.part === "hand"), ids = new Set();
    for (const list of Object.values(hand?.data.binds ?? {})) for (const id of list) if (id && get(id)?.song) ids.add(id);
    for (const s of st(this.player).songs ?? []) ids.add(s.id);
    return [...ids];
  },
  symphony(ids, ticks) { startSymphony(this.player, ids, ticks, this.mod); },
  /** A risen on top of the ones you may have, gone after `ticks`. */
  raiseExtra(type, at, ticks) {
    const m = this.mod ?? {}, e = raiseRisen(this.player, type, at, this.dim, { extra: true, eager: true, dmg: m.minionDmg ?? 1, lifebond: !!m.lifebond });
    if (e) crumbleIn(this.player, e, this.half(ticks));
    return e;
  },
  /** A shot (shotsNear) stops in the air and is gone. */
  stopShot({ e }) { try { e.remove(); return true; } catch { return false; } },
  /** Hold a mob in the air in front of you; call it again and again. False if it's gone. */
  carry(e, far = 2.4, up = 0.5) {
    if (!e.isValid) return false;
    const p = this.player, dir = V.flat(p.getViewDirection()), eye = V.up(p.location, 1.2), d = Math.max(0.8, Math.min(far, (this.wall(far + 0.6, eye, dir)?.dist ?? 99) - 0.6));
    try { e.teleport(V.up(V.add(p.location, V.scale(dir, d)), up)); } catch { return false; }
    return true;
  },

  // ---- 0.46.0: things that stand somewhere for a while
  /** Put a model down for `ticks`. Used again with the same key, the first one goes: there is one of each per player. o: spawnModel's. */
  plant(key, name, at, ticks, o = {}) {
    const all = (st(this.player).planted ??= {});
    all[key]?.remove();
    return (all[key] = this.model(name, at, { ...o, life: ticks / 20 }));
  },
  /** Fence off: whoever stands less than `d` blocks past a line (`deep` = how far past it they are) goes back along `out`. Big bosses walk through. */
  keepOut(e, out, deep) { if (!this.isBoss(e)) this.push(e, V.scale(V.flat(out), Math.min(1, 0.35 + deep * 0.3)), 0.12); },

  // ---- Shapes
  /** Living things in front of you within `r` blocks; minDot 0 = half a circle, 0.5 = a cone. All around where an On Hit skill lands. */
  inFront(r, minDot = 0.3) {
    const me = this.here;
    return this.mobsNear(me, r).filter((e) => {
      const d = V.sub(e.location, me);
      return this.fromImpact || Math.hypot(d.x, d.z) < 0.6 || V.dot(V.flat(d), this.flatDir) >= minDot;
    });
  },
  /** A run of `dist` blocks: fn(mob) once for each mob you pass. Returns a promise of the first one. */
  dash(dist, fn, dir = this.flatDir) {
    const l = this.landLater(), met = new Set(), ticks = 8, far = dist * (this.mod.rangeMult ?? 1);
    for (let t = 0; t <= ticks; t++) this.later(t + 1, () => {
      const me = this.player.location;
      if (t % 3 === 0 && t < ticks) this.push(this.player, V.scale(dir, 1.05 * far / 8), 0.06);
      for (const e of this.mobsNear(V.add(me, V.scale(dir, 0.6)), 1.9)) {
        if (met.has(e.id)) continue;
        met.add(e.id); fn(e); l.land(this.hitEntity(e));
      }
      if (t === ticks) l.done();
    });
    return l.promise;
  },
  /** A jagged line of light from a to b (lightning). */
  zap(a, b, element = "storm") {
    const d = V.sub(b, a), n = Math.max(2, Math.round(V.len(d) / 0.9));
    let from = a;
    for (let k = 1; k <= n; k++) {
      const j = k < n ? 0.35 : 0, to = V.add(V.add(a, V.scale(d, k / n)), { x: (Math.random() - 0.5) * 2 * j, y: (Math.random() - 0.5) * 2 * j, z: (Math.random() - 0.5) * 2 * j });
      this.streak(from, to, element, { step: 0.18, size: 0.13, life: 0.22 });
      from = to;
    }
  },
  /**
   * Straight through every mob on a line, up to a wall. o: { reach, radius, hits, element, draw(from, to, leg) }.
   * Bounces with Ricochet and forks with Fork. Returns the mobs, first one first.
   */
  line(o) {
    const met = new Set(), hit = [];
    let from = this.origin, dir = this.aimed(this.reach(o.reach)), left = this.reach(o.reach);
    const bounces = o.solid ? 0 : this.mod.bounces ?? 0;
    for (let leg = 0; leg <= bounces && left > 1; leg++) {
      const stop = this.wall(left, from, dir), len = stop?.dist ?? left;
      for (let d = leg ? 0.2 : 0.8; d <= len; d += 0.7) {
        for (const e of this.mobsNear(V.up(V.add(from, V.scale(dir, d)), -0.9), o.radius)) {
          if (met.has(e.id)) continue;
          met.add(e.id); hit.push(e);
          this.apply(e, o.hits, dir, o.element);
          if (hit.length === 1) this.forkFrom(e, dir, o.hits.damage ?? 0, o.element);
        }
      }
      const end = V.add(from, V.scale(dir, len)), n = NORMALS[stop?.face];
      o.draw?.(V.add(from, V.scale(dir, leg ? 0 : 0.8)), end, leg);
      if (!n) break;
      left -= len;
      dir = V.sub(dir, V.scale(n, 2 * V.dot(dir, n)));
      from = V.add(end, V.scale(n, 0.2));
    }
    return hit;
  },
  /** The way you're moving on the ground, or `still` if you stand. */
  moving(still = this.flatDir) {
    try { const m = this.player.getVelocity(); if (Math.hypot(m.x, m.z) > 0.04) return V.flat(m); } catch { /* ignore */ }
    return still;
  },
  /** A circle of shapes going round someone for `ticks` (Bone Shield). o: glow options, `n` how many, `radius`. */
  orbit(who, element, ticks, o = {}) {
    const n = o.n ?? 3;
    for (let t = 0; t < ticks; t += 2) this.later(t + 1, () => {
      if (!who.isValid) return;
      for (let k = 0; k < n; k++) {
        const a = t * 0.22 + (k * Math.PI * 2) / n;
        this.glow(V.add(who.location, { x: Math.cos(a) * (o.radius ?? 0.9), y: 0.9 + Math.sin(t * 0.1 + k) * 0.25, z: Math.sin(a) * (o.radius ?? 0.9) }), element, { size: 0.16, life: 0.16, ...o });
      }
    });
  },

  // ---- The Ranger's arrows
  /** For skills about what an arrow does to a mob: on Arrow hits it's that mob, on the other triggers a new arrow brings it. */
  onArrow(fn) {
    const mob = this.event?.mob;
    if (mob?.isValid) { fn(mob, this.dir); return this.hitEntity(mob); }
    const l = this.landLater(), dir = this.dir;
    this.sound("random.bow", this.center, { volume: 1, pitch: 1.1 });
    this.shootArrow({ dir, speed: 3, applies: true, onMob: (e) => { fn(e, dir); l.land(this.hitEntity(e)); }, onBlock: () => l.done() });
    this.later(60, () => l.done());
    return l.promise;
  },
  /** Your arrows and pets deal 25% more to it, and so do your skills (Marked Prey). */
  hunt(e, ticks) { huntMark(e, this.player, ticks); this.mark(e, ticks); },
  /** Your next `n` arrows fly straight and hit harder (Eagle Eye, hunter.js). */
  eagleEye(n, mult, ticks) { eagleEye(this.player, n, mult, ticks); },

  // ---- Songs and minions
  /** Your songs work one level stronger for `ticks`, from this moment. */
  quickTempo(ticks) { quickTempo(this.player, ticks); },
  /** Your minion with the least of its health left, or undefined if none is hurt. */
  hurtMinion() {
    let best, low = 0.999;
    for (const m of this.minions()) { try { const h = m.entity.getComponent("minecraft:health"), r = h.currentValue / (h.effectiveMax || 1); if (r < low) { best = m; low = r; } } catch { /* gone */ } }
    return best;
  },
  /** Your minion closest to you, or undefined. */
  nearestMinion(r = 32) {
    const me = this.player.location;
    return this.minions().map((m) => ({ m, d: V.dist(m.entity.location, me) })).filter((x) => x.d <= r).sort((a, b) => a.d - b.d)[0]?.m;
  },
  /** Send one minion away for good: its mana is free again. */
  letGo(m) { return release(this.player, m.id); },
  /** Your tamed hawk, if it's near. */
  hawk(r = 48) {
    try { return this.dim.getEntities({ type: "mcrpg:hawk", location: this.player.location, maxDistance: r }).find((e) => e.getDynamicProperty("mcrpg:owner") === this.player.id); } catch { return undefined; }
  },
  /** Trade places with one of these (minions or risen): the one closest to where you look. Returns it, or undefined if you look at none. */
  tradePlaces(list, range = 24) {
    const { player } = this, me = { ...player.location }, eye = player.getHeadLocation(), look = player.getViewDirection();
    const near = list.map((m) => { const d = V.sub(V.up(m.entity.location, 0.7), eye), n = V.len(d); return { m, n, dot: V.dot(V.scale(d, 1 / (n || 1)), look) }; })
      .filter((x) => x.n <= this.reach(range));
    const seen = near.filter((x) => x.dot > 0.8).sort((a, b) => b.dot - a.dot)[0] ?? near.sort((a, b) => a.n - b.n)[0];   // the one you look at, or the nearest
    if (!seen) return undefined;
    const e = seen.m.entity, there = { ...e.location };
    this.teleport(there);
    try { e.teleport(V.up(me, 0.1)); } catch { /* blocked */ }
    return { entity: e, from: me, to: there };
  },
  /** Shadow Strike and Shadow Chain with no mob to step behind: out of the shadows up to `far` blocks ahead, with the same stab. */
  shadowStep(far) {
    const dark = [0.18, 0.12, 0.25], from = { ...this.here }, to = this.fromImpact ? undefined : this.walk(far, this.flatDir);
    this.smoke(V.up(from, 0.8), "shadow", { count: 10, speed: 1.2, size: 0.22, radius: 0.5, color: dark });
    this.sound("mob.endermen.portal", from, { volume: 0.5, pitch: 1.6 });
    this.later(1, () => { this.smoke(V.up(to ?? from, 0.8), "shadow", { count: 8, speed: 1, size: 0.2, radius: 0.4, color: dark }); this.slash("steel", "thrust", 2); });
    return { point: V.up(to ?? from, 1) };
  },
  /** Items lying on the ground within `r` blocks of you. */
  itemsNear(r) { try { return this.dim.getEntities({ type: "minecraft:item", location: this.player.location, maxDistance: r }); } catch { return []; } },
  /** That spot on the ground (models.js). */
  groundAt(at) { return groundAt(this.dim, at); },
  /** 0.66.0: the ground under what you aim at, 24 blocks away at most: where a trap or a net comes down when its arrow flies off and hits nothing. */
  dropSpot() { return groundAt(this.dim, this.ray(24).point, 3, 48); },
  /** Minions that guard a spot (Guard Spot, summons.js). */
  guards() { return posted(this.player); },
  sendToPost(m, at) { return sendToPost(m, at); },
  unpost(m) { return unpost(m); },
};
