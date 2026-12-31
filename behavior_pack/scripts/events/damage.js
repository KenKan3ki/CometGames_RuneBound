// Damage: what you deal (Rage, Inspiration), what your hawk, minions and risen deal, and what hits you.
// Three listeners for the same event, in this order; a mistake in one doesn't stop the others.
import { system, world } from "@minecraft/server";
import { LOW_HEALTH, isHelper } from "../engine/config.js";
import { arrowDealt, isSkillArrow, skillArrowHurt } from "../engine/arrows.js";
import { makeCtx } from "../engine/api.js";
import { attempt } from "../engine/attempt.js";
import { castAction } from "../engine/cast.js";
import { classOf, getRes, inFrenzy, onDealDamage, onHurtBy, setFrenzyNotice } from "../engine/classes.js";
import { HAWK, hawkHit } from "../engine/hawk.js";
import { isFriend } from "../engine/helper_aim.js";
import { plainArrowHurt, tippedHurt } from "../engine/hunter.js";
import { wake } from "../engine/sleep.js";
import { helperHit, noteHit, sawHit, stillBurning, struckBy, ungrown } from "../engine/hits.js";
import { imbueHit } from "../engine/imbue.js";
import { hostile, jobXp } from "../engine/levels.js";
import { CREEPER, creeperBang, creeperLit, onHit as necroHit, risenOf } from "../engine/necro.js";
import { chainedHurt, dealtNow, exposedHurt, guardsAnswer, hurtNow, parried, swungNow } from "../engine/moments.js";
import { breachHurt } from "../engine/mace.js";
import { notify } from "../engine/notify.js";
import { mayHit } from "../engine/party.js";
import { isPlayer } from "../engine/player.js";
import { lowTrinkets } from "../engine/relics.js";
import { answerNow } from "../engine/seal_hooks.js";
import { onLowHealth, sealsAnswer, weaponHurt } from "../engine/seals.js";
import { onNearbyDamage } from "../engine/songs.js";
import { st } from "../engine/state.js";
import { isNudge } from "../engine/taunt.js";
import { jab, oddJab } from "../mobs/pitchfork.js";
import { isMinion, minionHit, minionsOf, shareHurt } from "../engine/summons.js";

// ---- What you deal (Rage and Frenzy, a Bard's Inspiration) ----
setFrenzyNotice((p) => notify(p, "§cFrenzy! §7Skills are free for 8 seconds, one a second", 60));
world.afterEvents.entityHurt.subscribe(({ hurtEntity, damage, damageSource }) => {
  const player = damageSource?.damagingEntity;
  if (!isPlayer(player) || hurtEntity?.id === player.id || isHelper(hurtEntity?.typeId) || !(damage > 0) || isNudge(hurtEntity, player)) return;
  if (isPlayer(hurtEntity) && !mayHit(player, hurtEntity)) return;
  const frenzy = inFrenzy(player);
  const plain = ungrown(hurtEntity, damage, damageSource.cause);   // bars, healing and XP don't grow with a skill's damage (growth.js)
  onDealDamage(player, plain);
  onNearbyDamage(player, plain);   // phase 5: Bards near the fight gain Inspiration
  dealtNow(player, hurtEntity, damage, plain);   // Bloodlust
  const swung = swungNow(player, hurtEntity, damage, damageSource.cause);   // Blood Oath, Twin Shadow
  if (swung) attempt("seal damage", () => weaponHurt(player, hurtEntity, damage));   // Momentum, First Blood, Pin, Huntsman
  if (swung) attempt("breach", () => breachHurt(player, hurtEntity, damage));
  if (swung || oddJab(damageSource.cause)) attempt("pitchfork", () => jab(player, hurtEntity));
  if (classOf(player) !== "barbarian") return;
  // the Barbarian's class job: damage dealt in Frenzy (or with Rage half full or more), on hostile mobs
  if (hostile(hurtEntity) && (frenzy || getRes(player, "barbarian") >= 50)) jobXp(player, plain * 0.5);
  if (frenzy && damageSource.cause === "entityAttack") {
    try { const h = player.getComponent("minecraft:health"); h.setCurrentValue(Math.min(h.effectiveMax, h.currentValue + 1)); } catch { /* ignore */ }
  }
});

// ---- What your hawk, minions, risen, pets and skill arrows deal ----
world.afterEvents.entityHurt.subscribe(({ hurtEntity, damage, damageSource }) => {
  const d = damageSource?.damagingEntity;
  if (isNudge(hurtEntity, d)) return;   // a taunt
  if (d?.typeId === HAWK) hawkHit(d, hurtEntity);
  else if (isMinion(d)) minionHit(d, hurtEntity, damage);   // the wisp's bolts count as its own
  // runes: arrows a skill shot, and pets, minions and risen that a rune made stronger or pointed at this mob
  attempt("rune hit", () => {
    noteHit(hurtEntity);
    if (isPlayer(d) || helperOwner(d)) struckBy(hurtEntity, d); else if (!d && /^fire(Tick)?$/.test(damageSource?.cause)) stillBurning(hurtEntity);
    if (isPlayer(hurtEntity)) sawHit(hurtEntity, damage);
    if (damage > 0) wake(hurtEntity);   // Lullaby
    if (isPlayer(d) && isPlayer(hurtEntity) && !mayHit(d, hurtEntity)) { if (isSkillArrow(damageSource?.damagingProjectile)) skillArrowHurt(damageSource.damagingProjectile, hurtEntity, damage); return; }   // your party: nothing extra
    exposedHurt(hurtEntity, damage, d);   // Sunder
    chainedHurt(hurtEntity, damage);   // Soul Chain
    if (isPlayer(d) && damageSource.cause === "projectile") tippedHurt(d, hurtEntity);   // Venom Tips
    if (isPlayer(d) && damageSource.cause === "projectile" && damageSource.damagingProjectile && !isSkillArrow(damageSource.damagingProjectile)) plainArrowHurt(d, damageSource.damagingProjectile, hurtEntity, damage);
    if (isSkillArrow(damageSource?.damagingProjectile)) skillArrowHurt(damageSource.damagingProjectile, hurtEntity, damage);
    else if (d && !isPlayer(d) && (isPlayer(hurtEntity) ? isRivalOf(d, hurtEntity) : !isFriend(hurtEntity, d))) {
      const id = helperOwner(d), owner = damage > 0 && world.getAllPlayers().find((p) => p.id === id);
      helperHit(d, hurtEntity, damage, id);
      if (owner) imbued(owner, hurtEntity);   // 0.60.0: a summoner's imbue seal works through the summons
    }
  });
  if (isPlayer(d) && damageSource.cause === "projectile" && damageSource.damagingProjectile && !isHelper(hurtEntity?.typeId) && (!isPlayer(hurtEntity) || mayHit(d, hurtEntity)))
  {
    attempt("seal damage", () => weaponHurt(d, hurtEntity, damage, "projectile", arrowDealt(damageSource.damagingProjectile, damage)));   // arrows, a skill's too
    attempt("imbue seal", () => imbued(d, hurtEntity));
  }
  attempt("necro hit", () => necroHit(hurtEntity, damage, damageSource));   // the Curse's bonus, and hits by risen
});

/** A hit that isn't a swing (events/melee.js) or a skill's (engine/api.js hurt): an arrow's or a summon's. */
const imbued = (player, mob) => imbueHit(player, mob, () => makeCtx(player, "other", { cls: classOf(player) }).sure());
/** Is this player outside the party of whoever this pet, minion or risen belongs to? */
function isRivalOf(e, player) { const id = helperOwner(e), p = id && world.getAllPlayers().find((x) => x.id === id); return !!p && mayHit(p, player); }
/** The player a pet, minion or risen belongs to (their id). */
function helperOwner(e) {
  try { const v = e.getDynamicProperty("mcrpg:owner"); if (typeof v === "string") return v; } catch { /* a vanilla mob */ }
  try { return e.getComponent("minecraft:tameable")?.tamedToPlayerId; } catch { return undefined; }
}

// ---- 0.28.0 Parry: a hit that did no damage has no hurt event, so the hit itself counts
world.afterEvents.entityHitEntity.subscribe(({ damagingEntity, hitEntity }) => { if (isPlayer(hitEntity)) parried(hitEntity, damagingEntity); });
world.afterEvents.projectileHitEntity.subscribe((ev) => { let hit; try { hit = ev.getEntityHit()?.entity; } catch { return; } if (isPlayer(hit) && ev.source && ev.source.id !== hit.id) parried(hit, ev.source); });

// ---- 0.20.0: the Necromancer's Risen Creeper: its fuse, and its bang (which breaks no blocks) ----
world.afterEvents.dataDrivenEntityTrigger.subscribe(({ entity }) => creeperLit(entity), { entityTypes: [CREEPER], eventTypes: ["mcrpg:lit"] });
world.beforeEvents.explosion.subscribe(creeperBang);

// ---- 0.65.0: an effect is about to start on a player (Purity makes the bad ones shorter)
world.beforeEvents.effectAdd.subscribe((ev) => { if (isPlayer(ev.entity)) attempt("effect seals", () => answerNow(ev.entity, "onEffect", ev)); });

const alive = (p) => { try { return p.getComponent("minecraft:health").currentValue > 0; } catch { return false; } };
// ---- Get hurt, and Low health ----
world.afterEvents.entityHurt.subscribe(({ hurtEntity: player, damage, damageSource }) => {
  if (!isPlayer(player)) return;
  const s = st(player), now = system.currentTick;
  if (damageSource?.damagingEntity && parried(player, damageSource.damagingEntity, damage)) return;   // Parry: as if it never hit you
  s.lastHurt = now;
  if (damageSource?.cause === "fall") {   // Crater and the soft landings give it back (skill_kit.js)
    s.fallHurt = { at: now, n: damage ?? 0 };
    const soft = s.soft; s.soft = undefined;
    if (soft && soft.until >= now && alive(player)) attempt("soft landing", () => soft.ctx.healFall(player));
  }
  // Runebound: only hits from mobs and players count as combat (not falls, cactus or lava)
  if (damageSource?.damagingEntity && now > s.selfHurtUntil) {
    onHurtBy(player, damage ?? 0);
    attempt("lifebond", () => shareHurt(player, damage ?? 0, [...minionsOf(player), ...risenOf(player)].map((m) => m.entity)));
    if (alive(player)) guardsAnswer(player, damageSource.damagingEntity, damage ?? 0);   // Song of Thorns, Bodyguard
    if (alive(player)) hurtNow(player, damageSource.damagingEntity, damage ?? 0);   // Loyal Shield, Pain Into Power
    // the Vanguard's class job: damage taken from hostile mobs in a fight
    if (classOf(player) === "vanguard" && hostile(damageSource.damagingEntity)) jobXp(player, (damage ?? 0) * 0.5);
  }
  sealsAnswer(player, "onHurt", damage ?? 0, damageSource?.damagingEntity, damageSource?.cause);
  onLowHealth(player);
  // Low health: a hit that leaves you alive but below 3 hearts. Trinkets are ready again at 4 hearts (loops.js), scrolls above half your health
  // (charge.js), so a fight at low health doesn't fire them every hit. Overcharging (health paying for a spell) counts too.
  let hp = 99; try { hp = player.getComponent("minecraft:health").currentValue; } catch { /* ignore */ }
  if (!(hp > 0)) return;
  const event = { by: damageSource?.damagingEntity, damage };
  if (hp < LOW_HEALTH) {
    if (s.lowArmed) { s.lowArmed = false; attempt("low trinkets", () => lowTrinkets(player)); }
    castAction(player, "low_hp", { event });
  }
  if (now > s.selfHurtUntil && damage > 0) castAction(player, "hurt", { event, amount: damage / 2 });   // 0.53.0: every heart you lose counts
});
