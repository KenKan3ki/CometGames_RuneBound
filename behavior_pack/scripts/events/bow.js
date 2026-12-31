// The Ranger's bow (two-stage draw), crossbow (one special bolt) and arrows.
import { system, world } from "@minecraft/server";
import { ARROW_HIT_COOLDOWN, OVERDRAW_TICKS, isHelper } from "../engine/config.js";
import { bonusOf } from "../engine/armor_sets.js";
import { isSkillArrow, skillArrowHitBlock, skillArrowHitMob } from "../engine/arrows.js";
import { castAction } from "../engine/cast.js";
import { arrowFlew } from "../engine/hunter.js";
import { heldShot } from "../engine/sleep.js";
import { classOf, gainRes, resOf } from "../engine/classes.js";
import { barGain } from "../food/meal_effect.js";
import { isBound } from "../engine/gear.js";
import { steers } from "../engine/helm.js";
import { noteHit } from "../engine/hits.js";
import { hostile, jobXp } from "../engine/levels.js";
import { aim } from "../engine/notify.js";
import { mayHit } from "../engine/party.js";
import { isPlayer } from "../engine/player.js";
import { st } from "../engine/state.js";

// Drawing a bow past full draw for about a second more (OVERDRAW_TICKS in all) makes it glow and chime: the skill shot
// is ready. Letting go then fires the vanilla arrow as usual and casts Overdraw (or Crouch + overdraw). Letting go
// sooner is a normal shot. Only a Ranger's bow with something bound shows the cue.
let drawSeq = 0;
export function startDraw(player) {
  const s = st(player), id = ++drawSeq;
  s.draw = { start: system.currentTick, id, ready: false };
  if (classOf(player) !== "ranger" || !(isBound(player, "draw") || isBound(player, "draw_sneak")) || steers(player)) return;
  system.runTimeout(() => {
    if (!player.isValid || s.draw?.id !== id) return;
    s.draw.ready = true;
    try {
      player.playSound("chime.amethyst_block", { pitch: 1.4, volume: 1 });
      player.dimension.spawnParticle("minecraft:villager_happy", { x: player.location.x, y: player.location.y + 1.4, z: player.location.z });
    } catch { /* unloaded */ }
    aim(player, "§aSkill shot ready", 30);
  }, OVERDRAW_TICKS);
}
/** shot: the bow was let go (an arrow flew), not just put away. */
export function endDraw(player, shot) {
  const s = st(player), d = s.draw;
  if (!d) return;
  s.draw = null;
  if (!shot || system.currentTick - d.start < OVERDRAW_TICKS || classOf(player) !== "ranger") return;
  castAction(player, player.isSneaking ? "draw_sneak" : "draw");
}
// Crossbow: crouch while it loads and it loads the special bolt (if one is bound). The next shot fires that skill.
export function startLoad(player) {
  const s = st(player);
  s.xload = { start: system.currentTick, sneak: player.isSneaking };
  s.specialBolt = false;
}
export function endLoad(player) {
  const s = st(player), x = s.xload;
  if (!x) return;
  s.xload = null;
  if (system.currentTick - x.start < 10) return;                  // let go before it loaded
  if (!x.sneak || classOf(player) !== "ranger" || !isBound(player, "bolt") || steers(player)) return;
  s.specialBolt = true;
  aim(player, "§aSpecial bolt loaded", 40);
  try { player.playSound("chime.amethyst_block", { pitch: 0.9 }); } catch { /* left */ }
}
/** Right-click with a crossbow: either it starts loading (itemStartUse follows) or a loaded one shoots. */
export function crossbowUse(player) {
  const s = st(player), at = system.currentTick;
  system.runTimeout(() => {
    if (!player.isValid || (s.xload && s.xload.start >= at)) return;   // this click started loading, it didn't shoot
    if (!s.specialBolt) return;
    s.specialBolt = false;
    castAction(player, "bolt");
  }, 1);
}

// Arrows: a Ranger's normal arrows that hit a mob give Focus (more for long shots), job XP on hostile mobs, and cast
// "Arrow hits a mob". Skill arrows (engine/arrows.js) do their own thing and are removed when they hit a block.
export function arrowHit(player, mob, projectile) {
  if (!isPlayer(player) || !mob?.isValid || mob.id === player.id || isHelper(mob?.typeId)) return;
  if (isPlayer(mob) && !mayHit(player, mob)) return;   // your party
  if (classOf(player) !== "ranger") return;
  const s = st(player), now = system.currentTick, r = resOf("ranger");
  s.lastCombat = now;
  let dist = 0;
  try { const a = player.location, b = mob.location; dist = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z); } catch { /* gone */ }
  gainRes(player, (r.perArrowHit * bonusOf(player, "ranger", "arrows", 1) + Math.min(r.longShotMax, dist * r.perLongShot)) * barGain(player), "ranger");
  if (hostile(mob)) jobXp(player, 1 + Math.min(4, Math.floor(dist / 12)));
  if (now - (s.lastArrowCast ?? -99) < ARROW_HIT_COOLDOWN) return;
  s.lastArrowCast = now;
  s.arrowTarget = { id: mob.id, at: now };
  noteHit(mob);
  castAction(player, "arrow_hit", { event: { mob } });
}
// 0.26.0 Eagle Eye: a plain arrow of a Ranger who has it on keeps its line. A tick later, when the game has set its owner and speed.
world.afterEvents.entitySpawn.subscribe(({ entity }) => {
  if (entity?.isValid) heldShot(entity);   // stunned and sleeping mobs shoot nothing (sleep.js)
  if (entity?.typeId !== "minecraft:arrow") return;
  if (!world.getAllPlayers().some((p) => st(p).eagle)) return;
  system.runTimeout(() => {
    let owner; try { owner = entity.isValid && !isSkillArrow(entity) && entity.getComponent("minecraft:projectile")?.owner; } catch { return; }
    if (isPlayer(owner)) arrowFlew(owner, entity);
  }, 1);
});
world.afterEvents.projectileHitEntity.subscribe((ev) => {
  const { projectile, source } = ev;
  let mob;
  try { mob = ev.getEntityHit()?.entity; } catch { return; }
  if (isSkillArrow(projectile)) { if (mob) skillArrowHitMob(projectile, mob); return; }
  if (projectile?.typeId === "minecraft:arrow") arrowHit(source, mob, projectile);
});
world.afterEvents.projectileHitBlock.subscribe((ev) => {
  if (!isSkillArrow(ev.projectile)) return;
  let loc, face;
  try { const b = ev.getBlockHit(); loc = b?.block?.location; face = b?.face; } catch { /* gone */ }
  skillArrowHitBlock(ev.projectile, loc ?? ev.location, face, ev.location);
});
