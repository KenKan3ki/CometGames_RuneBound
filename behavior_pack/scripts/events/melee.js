// Hitting a mob with your hand or weapon: combos, imbue seals, next-hit effects, relics, seals and the "Hit a mob" trigger.
import { system, world } from "@minecraft/server";
import { HAMMER_FALL, HAMMER_PUSH, MACE_ENCHANTS, isDagger, isHammer, isHelper, takesMace } from "../engine/config.js";
import { makeCtx } from "../engine/api.js";
import { attempt } from "../engine/attempt.js";
import { castAction } from "../engine/cast.js";
import { bonusOf } from "../engine/armor_sets.js";
import { addCombo, classOf, comboText, levelOf, onHitMob } from "../engine/classes.js";
import { grownAt } from "../engine/growth.js";
import { BALLISTA, shipOf } from "../engine/helm.js";
import { noteHit } from "../engine/hits.js";
import { hitNow } from "../engine/moments.js";
import { imbueHit, imbueTrail } from "../engine/imbue.js";
import { hostile, jobXp } from "../engine/levels.js";
import { maceOn } from "../engine/mace.js";
import { notify } from "../engine/notify.js";
import { mayHit } from "../engine/party.js";
import { heldType, isPlayer } from "../engine/player.js";
import { relicHit } from "../engine/relics.js";
import { sealsAnswer } from "../engine/seals.js";
import { st } from "../engine/state.js";
import { isTaunted } from "../engine/taunt.js";

/** Runebound: melee hits this many ticks apart or less count as one combo. */
const COMBO_WINDOW = 40;

/** In the Rune Ballista an attack is a bolt, not a hit. */
const atBallista = (player) => shipOf(player)?.typeId === BALLISTA;
const onHitCtx = (player) => makeCtx(player, "other", { cls: classOf(player) }).sure();
world.afterEvents.entityHitEntity.subscribe(({ damagingEntity: player, hitEntity }) => {
  if (!isPlayer(player) || atBallista(player)) return;
  // 0.21.1: spell models and spikes can't be hit any more (custom_hit_test), but if one ever is, it isn't a mob:
  // it must not use up a charged-blade hit or count as hitting a mob.
  if (isHelper(hitEntity?.typeId)) return;
  if (isPlayer(hitEntity) && !mayHit(player, hitEntity)) return;   // 0.42.0: your party (or PvP is off): nothing goes off on them
  const s = st(player), now = system.currentTick;
  // 0.22.1: what goes off on a hit lands on the hit's own tick, when the game already protects the mob: hits.js makes it count.
  noteHit(hitEntity);
  // Runebound: count hits in a row for combos (Fighter Finisher), and let hit-filled resources gain.
  s.combo = now - s.comboAt <= COMBO_WINDOW ? s.combo + 1 : 1;
  s.comboAt = now;
  s.same = s.same?.id === hitEntity?.id && now - s.same.at <= 60 ? { id: s.same.id, n: s.same.n + 1, at: now } : { id: hitEntity?.id, n: 1, at: now };   // hits in a row on this mob (Hamstring)
  onHitMob(player);
  if (classOf(player) === "rogue" && hitEntity?.isValid && isDagger(heldType(player))) rogueHit(player, hitEntity);
  if (hitEntity?.isValid && takesMace(heldType(player))) attempt("hammer hit", () => hammerHit(player, hitEntity));
  attempt("relic hit", () => relicHit(player, heldType(player), hitEntity));
  attempt("imbue seal", () => imbueHit(player, hitEntity, () => onHitCtx(player)));
  const due = s.nextHit.filter((h) => h.until >= now);
  s.nextHit = [];
  for (const h of due) attempt("next-hit effect", () => h.fn(hitEntity, h.ctx.sure()));
  hitNow(player, hitEntity);   // Poisoned Blade, Metronome
  sealsAnswer(player, "onHit", hitEntity);
  castAction(player, "hit_mob", { event: { mob: hitEntity } });
});

// ---- 0.60.0: a swing with an imbue seal on leaves a trail, also when it hits nothing (needs @minecraft/server 2.5.0)
const NO_SWING = new Set(["Build", "DropItem", "Interact", "ThrowItem", "UseItem"]);
world.afterEvents.playerSwingStart.subscribe(({ player, swingSource }) => {
  if (!NO_SWING.has(swingSource) && !atBallista(player)) attempt("imbue trail", () => imbueTrail(player, () => onHitCtx(player)));
});

// ---- 0.55.0: the hammer: a shove, and more damage the farther you fell (John: like the mace, "just add a cap to it"). A blow that lands breaks your fall.
// 0.64.0: Density adds to it and Wind Burst throws you back up, also on the Bone Maul and the Dawnhammer, which have no shove or fall bonus of their own.
/** How far you fell when this hit came: still in the air, or just landed (the landing can be seen a tick or two before the hit). */
function fallen(player) {
  const s = st(player);
  if (s.airborne) return s.peakY === s.blowFrom ? 0 : (s.peakY ?? player.location.y) - player.location.y;
  return s.fell && system.currentTick - s.fell.at <= 3 ? s.fell.n : 0;
}
export function hammerHit(player, mob) {
  const ctx = onHitCtx(player), n = fallen(player), V = ctx.v, own = isHammer(heldType(player)), { density = 0, wind_burst: burst = 0 } = maceOn(player), s = st(player);
  if (own) ctx.push(mob, V.scale(V.flat(V.sub(mob.location, player.location)), HAMMER_PUSH), 0.12);
  if (n < HAMMER_FALL.from) return;
  const most = HAMMER_FALL.most / HAMMER_FALL.perBlock, more = (own ? Math.min(HAMMER_FALL.most, Math.round((n - 1) * HAMMER_FALL.perBlock)) : 0) + density * MACE_ENCHANTS.density.perBlock * Math.min(most, n - 1);
  if (more <= 0 && !burst) return;
  s.fell = undefined; s.blowFrom = s.peakY;   // one blow a fall
  ctx.hurt(mob, more, "entityAttack", "steel");
  ctx.softLanding(40);
  const at = V.up(mob.location, 0.3), big = n - 1 >= most;
  ctx.sound(big ? "mace.heavy_smash_ground" : "mace.smash_ground", at, { volume: 1 });
  ctx.wave(at, "steel", { radius: 0.4, count: 24, speed: big ? 6 : 4, size: 0.18, life: 0.35 });
  ctx.debris(at, "earth", { count: big ? 18 : 10, speed: 3.5, size: 0.1 });
  ctx.shake(big ? 0.2 : 0.1, 0.15);
  if (!burst) return;
  ctx.push(player, V.scale(ctx.moving({ x: 0, y: 0, z: 0 }), 0.3), MACE_ENCHANTS.wind_burst.up[burst]);
  s.peakY = player.location.y; s.blowFrom = undefined;   // up again: the next fall counts from here
  ctx.sound("wind_charge.burst", at, { volume: 1 });
  ctx.wave(at, "wind", { radius: 0.6, count: 24, speed: 7, size: 0.2, life: 0.4 });
}

// ---- Phase 5: the Rogue's dagger hits: a combo point each; from behind (a backstab) and from stealth they hurt more.
export function rogueHit(player, mob) {
  const s = st(player), now = system.currentTick;
  let c = addCombo(player, 1);
  let extra = 0, what = "";
  let behind = false;
  try {
    const look = mob.getViewDirection(), to = { x: player.location.x - mob.location.x, z: player.location.z - mob.location.z };
    const len = Math.hypot(to.x, to.z) || 1;
    behind = (look.x * to.x + look.z * to.z) / len < -0.35;
  } catch { /* mobs without a view direction */ }
  if (s.deathMark?.id === mob.id && s.deathMark.until > now) behind = true;   // Marked for Death
  if (behind) { extra += 3; what = "§6Backstab! "; }
  if ((s.vanishUntil ?? 0) > now) {   // the first hit out of Vanish
    extra += 6 * (isPlayer(mob) ? 1 : grownAt(levelOf(player, "rogue"))); what = "§5From the shadows! ";
    s.vanishUntil = 0;
    c = addCombo(player, bonusOf(player, "rogue", "ambush", 0));   // the Washi set: 2 more
    try { player.removeEffect("invisibility"); } catch { /* ignore */ }
  }
  if (isTaunted(mob)) extra += 1;
  if (extra) {
    attempt("rogue hit", () => onHitCtx(player).hurt(mob, extra, "entityAttack", "steel"));
    if (hostile(mob) && what) jobXp(player, 2);   // the Rogue's class job: backstabs (and finishers, in Eviscerate)
  }
  notify(player, `${what}§rCombo ${comboText(c)}`, 30);
}
