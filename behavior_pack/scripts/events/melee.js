// Hitting a mob with your hand or weapon: combos, imbue seals, next-hit effects, relics, seals and the "Hit a mob" trigger.
import { system, world } from "@minecraft/server";
import { isDagger, isHelper } from "../engine/config.js";
import { makeCtx } from "../engine/api.js";
import { attempt } from "../engine/attempt.js";
import { castAction } from "../engine/cast.js";
import { bonusOf } from "../engine/armor_sets.js";
import { addCombo, classOf, comboText, isTaunted, onHitMob } from "../engine/classes.js";
import { noteHit } from "../engine/hits.js";
import { hitNow } from "../engine/moments.js";
import { activeImbue } from "../engine/imbue.js";
import { hostile, jobXp } from "../engine/levels.js";
import { notify } from "../engine/notify.js";
import { mayHit } from "../engine/party.js";
import { heldType, isPlayer } from "../engine/player.js";
import { relicHit } from "../engine/relics.js";
import { runSeals } from "../engine/seal_hooks.js";
import { sealsAnswer } from "../engine/seals.js";
import { st } from "../engine/state.js";

/** Runebound: melee hits this many ticks apart or less count as one combo. */
const COMBO_WINDOW = 40;

const onHitCtx = (player) => makeCtx(player, "other", { cls: classOf(player) }).sure();
world.afterEvents.entityHitEntity.subscribe(({ damagingEntity: player, hitEntity }) => {
  if (!isPlayer(player)) return;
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
  attempt("relic hit", () => relicHit(player, heldType(player), hitEntity));
  const imbue = activeImbue(player);
  if (imbue && hitEntity?.isValid) runSeals([imbue.seal], "onImbueHit", onHitCtx(player), hitEntity);
  const due = s.nextHit.filter((h) => h.until >= now);
  s.nextHit = [];
  for (const h of due) attempt("next-hit effect", () => h.fn(hitEntity, h.ctx.sure()));
  hitNow(player, hitEntity);   // Poisoned Blade, Metronome
  sealsAnswer(player, "onHit", hitEntity);
  castAction(player, "hit_mob", { event: { mob: hitEntity } });
});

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
    extra += 6; what = "§5From the shadows! ";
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
