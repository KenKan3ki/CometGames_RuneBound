// The Butcher Table: put an animal on it, chop it with the Cleaver, one piece at a time.
// Right-click (a tap on touch, L2 on PlayStation) does both, so it works the same everywhere.
import { EquipmentSlot, system, world } from "@minecraft/server";
import { attempt } from "../engine/attempt.js";
import { debris, sound, elementOf } from "../engine/fx.js";
import { newItem } from "../engine/lore.js";
import { warn } from "../engine/notify.js";
import { isPlayer, takeHeld } from "../engine/player.js";
import { BY_ITEM, leftOn, onTable, withAnimal } from "./animals.js";
import { tell } from "./signals.js";

export const BUTCHER_TABLE = "mcrpg:butcher_table", CLEAVER = "mcrpg:cleaver";
/** Ticks between two chops: holding the button down chops at a steady pace. */
const PACE = 8;
const RED = [0.6, 0.12, 0.14];
const CRUMBS = { cow: [0.72, 0.16, 0.13], pig: [0.95, 0.55, 0.55], sheep: [0.7, 0.16, 0.13], goat: [0.55, 0.15, 0.2],
  horse: RED, donkey: RED, mule: RED, llama: RED, polar_bear: RED, sniffer: RED, strider: RED, camel: [0.85, 0.42, 0.33], hoglin: [0.8, 0.45, 0.42], turtle: [0.42, 0.66, 0.38], squid: [0.35, 0.45, 0.58], dunelatch: [0.55, 0.42, 0.28] }, PALE = [0.93, 0.74, 0.67];
const creative = (player) => String(player.getGameMode()).toLowerCase() === "creative";
const topOf = (block) => ({ x: block.location.x + 0.5, y: block.location.y + 1.15, z: block.location.z + 0.5 });
const lastUse = new Map();   // player id: tick

/** Drop a piece, with a little hop. */
function pop(dimension, at, [typeId, count]) {
  const item = dimension.spawnItem(newItem(typeId, count), at);
  try { item.clearVelocity(); item.applyImpulse({ x: (Math.random() - 0.5) * 0.12, y: 0.2, z: (Math.random() - 0.5) * 0.12 }); } catch { /* it drops anyway */ }
}

/** One use of the Cleaver. Unbreaking counts, and in creative it never wears. */
function wear(player, hands, cleaver) {
  if (creative(player)) return;
  const d = cleaver.getComponent("minecraft:durability");
  const unbreaking = cleaver.getComponent("minecraft:enchantable")?.getEnchantment("unbreaking")?.level ?? 0;
  if (!d || Math.random() >= 1 / (unbreaking + 1)) return;
  if (d.damage + 1 >= d.maxDurability) {
    hands.setEquipment(EquipmentSlot.Mainhand, undefined);
    player.dimension.playSound("random.break", player.location);
    return;
  }
  d.damage += 1;
  hands.setEquipment(EquipmentSlot.Mainhand, cleaver);
}

export function useButcherTable(player, block) {
  const now = system.currentTick;
  if (now - (lastUse.get(player.id) ?? -99) < PACE) return;
  lastUse.set(player.id, now);
  const hands = player.getComponent("minecraft:equippable"), held = hands?.getEquipment(EquipmentSlot.Mainhand);
  const { animal, chops } = onTable(block.permutation), at = topOf(block), dim = block.dimension;
  if (!animal) {
    const put = BY_ITEM.get(held?.typeId);
    if (!put) return warn(player, held?.typeId === CLEAVER ? "Put a carcass on the table first" : "Put a carcass, chicken, rabbit or fish on it");
    if (!creative(player) && !takeHeld(player, held.typeId)) return;
    block.setPermutation(withAnimal(block.permutation, put));
    sound(dim, "dig.wood", at, { pitch: 0.7, volume: 0.8 });
    return;
  }
  if (held?.typeId !== CLEAVER) return warn(player, "Chop it with a Cleaver");
  const next = Math.min(animal.chops.length, chops + 1 + tell("press", player, { animal })), last = next >= animal.chops.length;
  const looting = last ? held.getComponent("minecraft:enchantable")?.getEnchantment("looting")?.level ?? 0 : 0;
  block.setPermutation(last ? withAnimal(block.permutation) : withAnimal(block.permutation, animal, next));
  for (const piece of animal.chops.slice(chops, next).flat()) pop(dim, at, piece);
  const extra = Math.floor(Math.random() * (looting + 1)) + tell("chop", player, { animal, last, block });
  if (extra > 0 && animal.extra) pop(dim, at, [animal.extra, extra]);
  sound(dim, "mob.villager.work_butcher", at, { pitch: 0.85 + Math.random() * 0.25 });
  debris(dim, at, elementOf("earth"), { color: CRUMBS[animal.id] ?? PALE, count: 7, speed: 2.2, size: 0.06, life: 0.7, radius: 0.2 });
  wear(player, hands, held);
}

system.beforeEvents.startup.subscribe(({ blockComponentRegistry }) => {
  blockComponentRegistry.registerCustomComponent(BUTCHER_TABLE, {
    onPlayerInteract: ({ player, block }) => { if (isPlayer(player)) attempt("butcher table", () => useButcherTable(player, block)); },
  });
});

// Breaking the table (or blowing it up) drops what's still on it.
function spill(dimension, location, permutation) {
  if (permutation?.type?.id !== BUTCHER_TABLE) return;
  const at = { x: location.x + 0.5, y: location.y + 0.5, z: location.z + 0.5 };
  for (const piece of leftOn(permutation)) attempt("butcher table", () => pop(dimension, at, piece));
}
world.afterEvents.playerBreakBlock.subscribe(({ block, brokenBlockPermutation }) => spill(block.dimension, block.location, brokenBlockPermutation));
world.afterEvents.blockExplode.subscribe(({ block, explodedBlockPermutation }) => spill(block.dimension, block.location, explodedBlockPermutation));
world.afterEvents.playerLeave.subscribe(({ playerId }) => { lastUse.delete(playerId); });
