// Using blocks and mobs: the Arcane Table, the Class Table, blocks whose right-click shouldn't cast, geodes, feeding a hawk
// and sending a summon away.
import { ItemStack, system, world } from "@minecraft/server";
import { ARCANE_TABLE, CLASS_TABLE, MANA_CRYSTAL } from "../engine/config.js";
import { renew } from "../engine/arcane_table.js";
import { openClassTable } from "../engine/class_screen.js";
import { onFeedHawk } from "../engine/hawk.js";
import { onAnvil } from "../engine/mace.js";
import { isPlayer } from "../engine/player.js";
import { isBookType } from "../engine/registry.js";
import { onInteract as sendAway } from "../engine/send_away.js";
import { onForge } from "../engine/forge.js";
import { onBell } from "../engine/bell.js";
import { onShip } from "../engine/ships.js";
import { st } from "../engine/state.js";
import { pressUse } from "./right_click.js";

// Blocks whose right-click already does something; using an item on them shouldn't cast.
const INTERACTIVE = /chest|barrel|shulker|door|gate|button|lever|table|furnace|smoker|anvil|bed|bell|hopper|dispenser|dropper|crafter|loom|grindstone|stonecutter|lectern|beacon|brewing|cauldron|composter|jukebox|note_block|repeater|comparator|campfire|sign|frame|decorated_pot|chiseled_bookshelf|respawn_anchor|lodestone|ender_chest|vault|trial_spawner|kitchen_counter|scribing_desk/;

// Shovels make paths and hoes till soil on these blocks: that right-click shouldn't also cast.
const GROUND = /^minecraft:(grass_block|grass|dirt|coarse_dirt|podzol|mycelium|rooted_dirt|dirt_with_roots|grass_path|dirt_path|farmland|mud|moss_block)$/;
const isGroundTool = (typeId) => !!typeId && (typeId.endsWith("_shovel") || typeId.endsWith("_hoe"));

// Runs before the use events, so we know about the ground use before deciding to cast.
world.beforeEvents.playerInteractWithBlock.subscribe((ev) => {
  onAnvil(ev);
  if (isGroundTool(ev.itemStack?.typeId) && GROUND.test(ev.block.typeId)) st(ev.player).groundUseTick = system.currentTick;
});

// ---- The two tables ----
// The Class Table's own custom component opens it; the interact event is a fallback in case it isn't registered.
// Both can fire for one click, so a table opens at most once every 10 ticks.
function useTable(player, id) {
  const s = st(player), now = system.currentTick;
  s.tableOpened ??= {};
  if (now - (s.tableOpened[id] ?? -99) < 10) return;
  s.tableOpened[id] = now;
  system.run(() => { if (player.isValid) TABLES[id](player); });
}
const TABLES = { [CLASS_TABLE]: openClassTable };
system.beforeEvents.startup.subscribe(({ blockComponentRegistry }) => {
  for (const id of Object.keys(TABLES))
    blockComponentRegistry.registerCustomComponent(id, { onPlayerInteract: ({ player }) => { if (isPlayer(player)) useTable(player, id); } });
});
/** 0.45.0: the Arcane Table is a chest the game opens by itself (engine/arcane_table.js). One from an older version gets its slots here. */
function useArcaneTable(player, block) {
  if (block.getComponent("minecraft:inventory")?.container) return;
  const s = st(player), now = system.currentTick;
  if (now - (s.arcaneOpened ?? -99) < 10) return;
  s.arcaneOpened = now;
  system.run(() => { if (player.isValid) renew(block, player); });
}

world.afterEvents.playerInteractWithBlock.subscribe((ev) => {
  if (ev.isFirstEvent === false) return;
  if (ev.block.typeId === ARCANE_TABLE) return useArcaneTable(ev.player, ev.block);
  if (TABLES[ev.block.typeId]) return useTable(ev.player, ev.block.typeId);
  if (!ev.itemStack) return;
  if (INTERACTIVE.test(ev.block.typeId) || isBookType(ev.itemStack.typeId)) return;
  pressUse(ev.player, ev.itemStack);
});

// ---- Mana Crystals are also found in amethyst geodes (0.14.0): breaking a cluster can drop one ----
const CRYSTAL_DROP_CHANCE = 0.03;   // 0.18.0: rarer (was 0.1)
world.afterEvents.playerBreakBlock.subscribe(({ block, brokenBlockPermutation }) => {
  if (brokenBlockPermutation?.type?.id !== "minecraft:amethyst_cluster" || Math.random() >= CRYSTAL_DROP_CHANCE) return;
  try {
    const at = { x: block.location.x + 0.5, y: block.location.y + 0.5, z: block.location.z + 0.5 };
    block.dimension.spawnItem(new ItemStack(MANA_CRYSTAL, 1), at);
    block.dimension.spawnParticle("minecraft:totem_particle", at);
  } catch { /* unloaded */ }
});

// ---- Mobs: your own minion or risen is sent away, a ship's slot is opened, a hawk is fed ----
world.beforeEvents.playerInteractWithEntity.subscribe((ev) => { if (!onForge(ev) && !onBell(ev) && !sendAway(ev) && !onShip(ev)) onFeedHawk(ev); });
