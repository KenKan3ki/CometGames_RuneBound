// What an animal leaves behind. The meat is taken out of the game's own drop files (loot_tables/entities/), so this decides:
//   you, your pet, your minion or your risen killed it   a carcass
//   it burned                                            cooked meat
//   it fell, drowned or died in a farm                   raw meat
//   it was a baby                                        nothing
import { world } from "@minecraft/server";
import { attempt } from "../engine/attempt.js";
import { newItem } from "../engine/lore.js";
import { isRisen } from "../engine/necro.js";
import { isPlayer } from "../engine/player.js";
import { isMinion } from "../engine/summons.js";
import { BY_MOB } from "./animals.js";

const FIRE = new Set(["fire", "fireTick", "lava", "campfire", "soulCampfire", "magma"]);
const has = (e, component) => { try { return !!e.getComponent(component); } catch { return false; } };
const hunter = (e) => !!e && (isPlayer(e) || isMinion(e) || isRisen(e) || has(e, "minecraft:is_tamed"));

/** What a dead animal drops besides its leather and wool: [item, count], or undefined. */
export function meatOf(animal, { baby, burning, hunted }) {
  if (baby) return undefined;
  if (hunted && !burning) return [animal.item, 1];
  if (!animal.meat) return undefined;
  const [raw, cooked, least, most] = animal.meat;
  return [burning ? cooked : raw, least + Math.floor(Math.random() * (most - least + 1))];
}

world.afterEvents.entityDie.subscribe(({ deadEntity, damageSource }) => {
  const animal = BY_MOB.get(deadEntity?.typeId);
  if (!animal || !world.gameRules.doMobLoot) return;
  attempt("carcass", () => {
    const drop = meatOf(animal, { baby: has(deadEntity, "minecraft:is_baby"), burning: !animal.fireproof && (has(deadEntity, "minecraft:onfire") || FIRE.has(damageSource?.cause)), hunted: hunter(damageSource?.damagingEntity) });
    if (drop) { const l = deadEntity.location; deadEntity.dimension.spawnItem(newItem(...drop), { x: l.x, y: l.y + 0.4, z: l.z }); }
  });
});
