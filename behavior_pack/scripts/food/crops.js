// The seven crops: how they grow, what bone meal does, and the seeds hidden in grass.
import { EquipmentSlot, system, world } from "@minecraft/server";
import { attempt } from "../engine/attempt.js";
import { newItem } from "../engine/lore.js";
import { isPlayer, mayBuild, takeHeld } from "../engine/player.js";
import { tell } from "./signals.js";

/** seeds: what you plant. biomes: where breaking grass can drop it. wet: only grows on wet farmland. A new crop is one line here and one in tools/food/install.py. */
export const CROPS = {
  tomato: { seeds: "mcrpg:tomato_seeds", biomes: ["savanna", "savanna_plateau", "savanna_mutated", "savanna_plateau_mutated", "plains", "sunflower_plains"] },
  lettuce: { seeds: "mcrpg:lettuce_seeds", biomes: ["plains", "sunflower_plains", "meadow"] },
  onion: { seeds: "mcrpg:onion_seeds", biomes: ["forest", "forest_hills", "flower_forest", "birch_forest", "birch_forest_hills", "birch_forest_mutated", "birch_forest_hills_mutated"] },
  corn: { seeds: "mcrpg:corn_seeds", biomes: ["sunflower_plains", "savanna", "savanna_plateau", "savanna_mutated", "savanna_plateau_mutated"] },
  chili: { seeds: "mcrpg:chili_seeds", biomes: ["jungle", "jungle_hills", "jungle_edge", "jungle_mutated", "jungle_edge_mutated", "bamboo_jungle", "bamboo_jungle_hills"] },
  rice: { seeds: "mcrpg:rice", biomes: ["swampland", "swampland_mutated", "swamp", "mangrove_swamp"], wet: true },
  strawberry: { seeds: "mcrpg:strawberry_seeds", biomes: ["taiga", "taiga_hills", "taiga_mutated", "cold_taiga", "cold_taiga_hills", "cold_taiga_mutated", "mega_taiga", "mega_taiga_hills", "redwood_taiga_mutated", "redwood_taiga_hills_mutated", "cherry_grove"] },
};
export const GROWTH = "mcrpg:growth", RIPE = 3;
const SEED_CHANCE = 1 / 12;
/** Chance that a random tick grows the plant a stage: about 10 minutes from seed to ripe on wet farmland, 24 on dry. */
const WET = 1 / 3, DRY = 1 / 7;
const GRASS = new Set(["minecraft:short_grass", "minecraft:tall_grass", "minecraft:fern", "minecraft:large_fern", "minecraft:tallgrass", "minecraft:double_plant"]);
const cropOf = (typeId) => CROPS[/^mcrpg:(\w+)_crop$/.exec(typeId ?? "")?.[1]];
const nameOf = (typeId) => /^mcrpg:(\w+)_crop$/.exec(typeId ?? "")?.[1];
const creative = (player) => String(player.getGameMode()).toLowerCase() === "creative";
const grow = (block, by) => block.setPermutation(block.permutation.withState(GROWTH, Math.min(RIPE, block.permutation.getState(GROWTH) + by)));

export const Crop = {
  onRandomTick({ block }) {
    if (block.permutation.getState(GROWTH) >= RIPE || block.getLightLevel() < 9) return;
    const wet = (block.below()?.permutation.getState("moisturized_amount") ?? 0) > 0;
    if (!wet && cropOf(block.typeId)?.wet) return;
    if (Math.random() < (wet ? WET : DRY)) grow(block, 1);
  },
  onPlayerInteract({ block, dimension, player }) {
    if (!isPlayer(player) || !mayBuild(player) || block.permutation.getState(GROWTH) >= RIPE) return;
    if (player.getComponent("minecraft:equippable")?.getEquipment(EquipmentSlot.Mainhand)?.typeId !== "minecraft:bone_meal") return;
    if (!creative(player) && !takeHeld(player, "minecraft:bone_meal")) return;
    grow(block, Math.random() < 0.5 ? 1 : 2);
    const at = block.center();
    dimension.playSound("item.bone_meal.use", at);
    dimension.spawnParticle("minecraft:crop_growth_emitter", at);
  },
};
system.beforeEvents.startup.subscribe(({ blockComponentRegistry }) => blockComponentRegistry.registerCustomComponent("mcrpg:crop", Crop));

/** The seeds that grass can hide in this biome ("minecraft:plains" or "plains"). */
export const seedsIn = (biome) => { const b = String(biome ?? "").replace(/^minecraft:/, ""); return Object.values(CROPS).filter((c) => c.biomes.includes(b)).map((c) => c.seeds); };

world.afterEvents.playerBreakBlock.subscribe(({ player, block, brokenBlockPermutation, itemStackBeforeBreak }) => {
  const id = brokenBlockPermutation?.type?.id, at = { x: block.location.x + 0.5, y: block.location.y + 0.4, z: block.location.z + 0.5 };
  if (GRASS.has(id)) {
    if (itemStackBeforeBreak?.typeId === "minecraft:shears" || creative(player) || Math.random() >= SEED_CHANCE) return;
    attempt("seeds", () => {
      const seeds = seedsIn(block.dimension.getBiome(block.location)?.id);
      if (seeds.length) block.dimension.spawnItem(newItem(seeds[Math.floor(Math.random() * seeds.length)]), at);
    });
  } else if (nameOf(id)) {
    const crop = nameOf(id), ripe = brokenBlockPermutation.getState(GROWTH) >= RIPE;
    const extra = tell("harvest", player, { crop, ripe, block });
    if (ripe && extra > 0) attempt("harvest", () => block.dimension.spawnItem(newItem(`mcrpg:${crop}`, extra), at));
  }
});
