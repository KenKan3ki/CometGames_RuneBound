// Strawjack's Pitchfork: about one hit in four sends one of his crows at the mob you hit.
import { EntityDamageCause, EquipmentSlot, system, world } from "@minecraft/server";
import { RELICS } from "../engine/config.js";
import { isFriend } from "../engine/helper_aim.js";
import { takeHealth } from "../engine/hits.js";
import { puff, shoot, sound } from "./strawjack.js";

export const PITCHFORK = "mcrpg:strawjack_pitchfork", HELPER = "mcrpg:strawjack_crow_helper";
export const CROW_HIT = { ...RELICS[PITCHFORK].crow, delay: 4 };    // damage in health points, delay in ticks

/** What the crow leaves alone: you, your party, pets, summons, and villagers. */
const spared = (mob, player) => isFriend(mob, player) || mob.typeId === "minecraft:player" || /villager(_v2)?$|wandering_trader$/.test(mob.typeId) && !/zombie/.test(mob.typeId);

/** What skills, arrows and fire hurt with. A jab should come as a plain attack (swungNow in engine/moments.js tells it from a skill), but what Minecraft calls
 *  a spear's hit isn't confirmed: any cause that isn't one of these is the weapon too. */
const NOT_THE_WEAPON = new Set(["entityAttack", "magic", "projectile", "fire", "fireTick", "freezing", "lightning", "drowning", "wither", "sonicBoom", "entityExplosion", "thorns"]);
export const oddJab = (cause) => !NOT_THE_WEAPON.has(cause);
/** A swing of this player's weapon hurt a mob (events/damage.js; a skill's hits don't count). */
export function jab(player, mob) {
  if (spared(mob, player) || player.getComponent("minecraft:equippable")?.getEquipment(EquipmentSlot.Mainhand)?.typeId !== PITCHFORK || Math.random() >= CROW_HIT.chance) return;
  system.runTimeout(() => {
    if (!player.isValid || !mob.isValid || player.dimension.id !== mob.dimension.id || !(mob.getComponent("minecraft:health")?.currentValue > 0)) return;
    shoot(player, HELPER, [.6, 1.9, .3], mob, .95); sound(player, "mob.parrot.hurt", .6, .8);
  }, CROW_HIT.delay);
}
world.afterEvents.projectileHitEntity.subscribe((hit) => {
  if (hit.projectile?.typeId !== HELPER) return;
  const mob = hit.getEntityHit()?.entity;
  if (!mob?.isValid || spared(mob, hit.source)) return;
  // straight from its health: the game swallows a small hit that lands right after a big one
  if (takeHealth(mob, CROW_HIT.damage, { cause: EntityDamageCause.magic, damagingEntity: hit.source })) puff(mob, "mcrpg:strawjack_feathers", 1);
});
