// John's Origami Armory tool script, copied unchanged by tools/install_origami.py (0.18.0). main.js imports it.
// Makes the origami tools behave like tools. Bedrock lets custom items dig, but it does not till, strip, flatten or wear them out by itself.
// Nothing runs every tick: this only wakes up when a player mines a block with, or uses, one of these tools.
import { system, BlockPermutation, EquipmentSlot, GameMode, Player } from "@minecraft/server";

const TILL = { "minecraft:dirt": "minecraft:farmland", "minecraft:grass_block": "minecraft:farmland", "minecraft:grass_path": "minecraft:farmland", "minecraft:coarse_dirt": "minecraft:dirt" };
const PATH = new Set(["minecraft:grass_block", "minecraft:dirt", "minecraft:coarse_dirt", "minecraft:dirt_with_roots", "minecraft:podzol", "minecraft:mycelium"]);
const BARK = /^minecraft:(?!stripped_)[a-z_]+_(log|wood|stem|hyphae)$|^minecraft:bamboo_block$/;
const NOT_BARK = new Set(["minecraft:melon_stem", "minecraft:pumpkin_stem", "minecraft:mushroom_stem"]);

function wear(player, itemId, amount) {
  if (!(player instanceof Player) || player.getGameMode() === GameMode.Creative) return;
  const hands = player.getComponent("minecraft:equippable");
  const tool = hands?.getEquipment(EquipmentSlot.Mainhand);
  const durability = tool?.getComponent("minecraft:durability");
  if (!durability || tool.typeId !== itemId) return;
  const unbreaking = tool.getComponent("minecraft:enchantable")?.getEnchantment("unbreaking")?.level ?? 0;
  let loss = 0;
  for (let i = 0; i < amount; i++) if (Math.random() * 100 < 100 / (unbreaking + 1)) loss++;
  if (!loss) return;
  if (durability.damage + loss >= durability.maxDurability) {
    hands.setEquipment(EquipmentSlot.Mainhand, undefined);
    player.dimension.playSound("random.break", player.location);
    return;
  }
  durability.damage += loss;
  hands.setEquipment(EquipmentSlot.Mainhand, tool);
}

function change(block, kind, openAbove) {
  const id = block.typeId;
  if (kind === "hoe" && TILL[id] && openAbove) return ["use.gravel", BlockPermutation.resolve(TILL[id])];
  if (kind === "shovel") {
    if (PATH.has(id) && openAbove) return ["use.grass", BlockPermutation.resolve("minecraft:grass_path")];
    if ((id === "minecraft:campfire" || id === "minecraft:soul_campfire") && !block.permutation.getState("extinguished")) return ["random.fizz", block.permutation.withState("extinguished", true)];
  }
  if (kind === "axe" && BARK.test(id) && !NOT_BARK.has(id)) return ["use.wood", BlockPermutation.resolve(id.replace("minecraft:", "minecraft:stripped_"), { pillar_axis: block.permutation.getState("pillar_axis") })];
  return undefined;
}

system.beforeEvents.startup.subscribe(({ itemComponentRegistry }) => {
  itemComponentRegistry.registerCustomComponent("origami:tool", {
    onMineBlock({ source, itemStack }, { params }) {
      if (itemStack) wear(source, itemStack.typeId, params.wear ?? 1);
    },
    onUseOn({ source, itemStack, block, blockFace }, { params }) {
      if (!(source instanceof Player) || source.getGameMode() === GameMode.Adventure || source.getGameMode() === GameMode.Spectator) return;
      const done = change(block, params.kind, blockFace !== "Down" && (block.above()?.isAir ?? false));
      if (!done) return;
      block.setPermutation(done[1]);
      block.dimension.playSound(done[0], block.center());
      wear(source, itemStack.typeId, 1);
    }
  });
});
