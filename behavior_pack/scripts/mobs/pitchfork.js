// Strawjack's Pitchfork: about one hit in four sends one of his crows at the mob you hit.
import { EntityDamageCause, EquipmentSlot, system, world } from "@minecraft/server";
import { RELICS } from "../engine/config.js";
import { ID, puff, shoot, sound } from "./strawjack.js";

export const PITCHFORK = "mcrpg:strawjack_pitchfork", HELPER = "mcrpg:strawjack_crow_helper";
export const CROW_HIT = { ...RELICS[PITCHFORK].crow, delay: 4 };    // damage in health points, delay in ticks

const NOT_A_JAB = new Set([EntityDamageCause.magic, EntityDamageCause.projectile, EntityDamageCause.thorns, EntityDamageCause.entityExplosion]);

// entityHurt and not entityHitEntity: clicking fast on a mob that cannot be hurt yet must not call crows
world.afterEvents.entityHurt.subscribe(({ hurtEntity: mob, damageSource: { cause, damagingEntity: player } }) => {
  if (NOT_A_JAB.has(cause) || player?.typeId !== "minecraft:player" || mob.typeId === "minecraft:player") return;
  if (player.getComponent("minecraft:equippable")?.getEquipment(EquipmentSlot.Mainhand)?.typeId !== PITCHFORK || Math.random() >= CROW_HIT.chance) return;
  system.runTimeout(() => {
    if (!player.isValid || !mob.isValid || player.dimension.id !== mob.dimension.id || !(mob.getComponent("minecraft:health")?.currentValue > 0)) return;
    shoot(player, HELPER, [.6, 1.9, .3], mob, .95); sound(player, "mob.parrot.hurt", .6, .8);
  }, CROW_HIT.delay);
});
world.afterEvents.projectileHitEntity.subscribe((hit) => {
  if (hit.projectile?.typeId !== HELPER) return;
  const mob = hit.getEntityHit().entity, h = mob?.isValid ? mob.getComponent("minecraft:health") : undefined;
  if (!h || h.currentValue <= 0 || mob.typeId === "minecraft:player" || mob.typeId === ID && mob.getProperty("mcrpg:state") === 2) return;      // his flock cannot be hurt
  // straight from its health: the game swallows a small hit that lands right after a big one. The last blow is a real hit, so it counts as your kill
  if (h.currentValue > CROW_HIT.damage) h.setCurrentValue(h.currentValue - CROW_HIT.damage);
  else mob.applyDamage(CROW_HIT.damage, { cause: EntityDamageCause.magic, damagingEntity: hit.source });
  puff(mob, "mcrpg:strawjack_feathers", 1);
});
