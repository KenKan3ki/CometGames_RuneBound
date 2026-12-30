// Mining, Woodcutting and Farming: XP for what you break, a chance of more, and the perks that break or plant more than one block.
// A block a perk breaks gives the same drops, XP and tool wear as one you break yourself.
import { BlockPermutation, EquipmentSlot, ItemStack, system, world } from "@minecraft/server";
import { attempt } from "../engine/attempt.js";
import { mayBuild } from "../engine/player.js";
import { st } from "../engine/state.js";
import { onFood } from "../food/signals.js";
import { creative, gain, has, lucky, ready } from "./side.js";
import { forgetPlaced, markPlaced, wasPlaced } from "./placed.js";

// ---------------------------------------------------------------- what counts
/** Ore -> [its kind, XP, the game's own experience for each one a perk breaks]. Deepslate and glowing ones are the same kind. */
const ORES = {};
const ore = (kind, xp, exp, ...ids) => { for (const id of ids) ORES[`minecraft:${id}`] = { kind, xp, exp }; };
const both = (n) => [`${n}_ore`, `deepslate_${n}_ore`];
ore("coal", 3, [0, 2], ...both("coal")); ore("copper", 3, [0, 0], ...both("copper")); ore("amethyst", 3, [0, 0], "amethyst_cluster");
ore("iron", 6, [0, 0], ...both("iron")); ore("redstone", 6, [1, 5], ...both("redstone"), "lit_redstone_ore", "lit_deepslate_redstone_ore");
ore("lapis", 6, [2, 5], ...both("lapis")); ore("quartz", 6, [2, 5], "quartz_ore");
ore("gold", 8, [0, 0], ...both("gold")); ore("nether_gold", 8, [0, 1], "nether_gold_ore");
ore("diamond", 25, [3, 7], ...both("diamond")); ore("emerald", 25, [3, 7], ...both("emerald")); ore("debris", 50, [0, 0], "ancient_debris");

const WOODS = ["oak", "spruce", "birch", "jungle", "acacia", "dark_oak", "mangrove", "cherry", "pale_oak"];
/** Log -> { wood, xp, sapling }. Stripped logs and planks aren't trees. */
const LOGS = Object.fromEntries(WOODS.map((w) => [`minecraft:${w}_log`, { wood: w, xp: 4, sapling: w === "mangrove" ? "minecraft:mangrove_propagule" : `minecraft:${w}_sapling` }]));
for (const w of ["crimson", "warped"]) LOGS[`minecraft:${w}_stem`] = { wood: w, xp: 6 };
const WARTS = new Set(["minecraft:nether_wart_block", "minecraft:warped_wart_block"]);
const SOIL = /^minecraft:(grass_block|dirt|coarse_dirt|podzol|mycelium|dirt_with_roots|moss_block|pale_moss_block|mud|muddy_mangrove_roots|farmland)$/;

/** Crop -> { age: its state, ripe, gives, seed }. */
const CROPS = {
  "minecraft:wheat": { age: "growth", ripe: 7, gives: "minecraft:wheat", seed: "minecraft:wheat_seeds" },
  "minecraft:carrots": { age: "growth", ripe: 7, gives: "minecraft:carrot", seed: "minecraft:carrot" },
  "minecraft:potatoes": { age: "growth", ripe: 7, gives: "minecraft:potato", seed: "minecraft:potato" },
  "minecraft:beetroot": { age: "growth", ripe: 7, gives: "minecraft:beetroot", seed: "minecraft:beetroot_seeds" },
  "minecraft:nether_wart": { age: "age", ripe: 3, gives: "minecraft:nether_wart", seed: "minecraft:nether_wart" },
  "minecraft:cocoa": { age: "age", ripe: 2, gives: "minecraft:cocoa_beans", seed: "minecraft:cocoa_beans" },
};
const OURS = /^mcrpg:(\w+)_crop$/;
function cropOf(typeId) {
  if (CROPS[typeId]) return CROPS[typeId];
  const m = OURS.exec(typeId ?? "");
  return m ? { age: "mcrpg:growth", ripe: 3, gives: `mcrpg:${m[1]}`, seed: m[1] === "rice" ? "mcrpg:rice" : `mcrpg:${m[1]}_seeds`, ours: true } : undefined;
}

// ---------------------------------------------------------------- shared
const mid = (l) => ({ x: l.x + 0.5, y: l.y + 0.4, z: l.z + 0.5 });
const isA = (stack, tag) => { try { return !!stack?.hasTag(tag); } catch { return false; } };
const silk = (stack) => { try { return !!stack?.getComponent("minecraft:enchantable")?.getEnchantment("silk_touch"); } catch { return false; } };
/** What the game would drop for this block with this tool. */
function lootOf(permutation, tool) { try { return world.getLootTableManager().generateLootFromBlockPermutation(permutation, tool) ?? []; } catch { return []; } }
function drop(dimension, at, stacks) { for (const s of stacks) { try { dimension.spawnItem(s, mid(at)); } catch { /* unloaded */ } } }
const hands = (player) => player.getComponent("minecraft:equippable");
const held = (player) => { try { return hands(player)?.getEquipment(EquipmentSlot.Mainhand); } catch { return undefined; } };

/** Wear the held tool by one. Unbreaking counts. False when it broke or isn't there any more. */
function wear(player, typeId) {
  const tool = held(player);
  if (tool?.typeId !== typeId) return false;
  const d = tool.getComponent("minecraft:durability");
  if (!d) return true;
  const unbreaking = tool.getComponent("minecraft:enchantable")?.getEnchantment("unbreaking")?.level ?? 0;
  if (Math.random() >= 1 / (unbreaking + 1)) return true;
  if (d.damage + 1 >= d.maxDurability) {
    hands(player).setEquipment(EquipmentSlot.Mainhand, undefined);
    try { player.playSound("random.break"); } catch { /* left */ }
    return false;
  }
  d.damage += 1;
  hands(player).setEquipment(EquipmentSlot.Mainhand, tool);
  return true;
}
/** Every block round `from` (corners too) that `ok` accepts, nearest first, without `from` itself. */
function spread(dimension, from, max, ok) {
  const key = (l) => `${l.x},${l.y},${l.z}`, seen = new Set([key(from)]), out = [], todo = [from];
  while (todo.length && out.length < max) {
    const at = todo.shift();
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) {
      const l = { x: at.x + x, y: at.y + y, z: at.z + z }, k = key(l);
      if (seen.has(k) || out.length >= max) continue;
      seen.add(k);
      let b; try { b = dimension.getBlock(l); } catch { continue; }
      if (b && ok(b, l)) { out.push(l); todo.push(l); }
    }
  }
  return out;
}
/** Take blocks away one after another, a few each tick, so it looks like it falls. `each` gets the block before it goes; false stops. */
function topple(dimension, spots, perTick, each) {
  let i = 0;
  const run = system.runInterval(() => {
    for (let n = 0; n < perTick; n++, i++) {
      if (i >= spots.length) return system.clearRun(run);
      let b; try { b = dimension.getBlock(spots[i]); } catch { continue; }
      if (b && each(b, spots[i]) === false) return system.clearRun(run);
    }
  }, 1);
}

// ---------------------------------------------------------------- Mining
function mined(player, tool, permutation, at, dimension) {
  const o = ORES[permutation.type.id];
  if (!o || !isA(tool, "minecraft:is_pickaxe") || creative(player)) return;
  if (o.kind === "debris") { if (wasPlaced(dimension, at)) return forgetPlaced(dimension, at); } else if (silk(tool)) return;
  if (!lootOf(permutation, tool).length) return;   // a pickaxe too weak for it
  gain(player, "mining", o.xp);
  if (lucky(player, "mining")) drop(dimension, at, lootOf(permutation, tool));
  if (has(player, "rhythm")) haste(player, 120);
  if (has(player, "vein") && player.isSneaking) vein(player, tool, o, at, dimension);
}
function haste(player, ticks) {
  try { const e = player.getEffect("haste"); if (!e || (e.amplifier === 0 && e.duration < ticks)) player.addEffect("haste", ticks, { amplifier: 0, showParticles: false }); } catch { /* left */ }
}
function vein(player, tool, o, from, dimension) {
  const same = (b) => ORES[b.typeId]?.kind === o.kind;
  topple(dimension, spread(dimension, from, 15, (b, l) => same(b) && !(o.kind === "debris" && wasPlaced(dimension, l))), 2, (b, l) => {
    if (!player.isValid || !same(b)) return player.isValid;
    const perm = b.permutation, loot = lootOf(perm, tool);
    if (!loot.length || held(player)?.typeId !== tool.typeId) return false;
    b.setType("minecraft:air");
    drop(dimension, l, lucky(player, "mining") ? [...loot, ...lootOf(perm, tool)] : loot);
    try { dimension.playSound(o.kind === "quartz" || o.kind === "nether_gold" ? "dig.nether_gold_ore" : "dig.stone", mid(l), { volume: 0.7 }); } catch { /* unloaded */ }
    const n = o.exp[0] + Math.floor(Math.random() * (o.exp[1] - o.exp[0] + 1));
    if (n) { try { player.addExperience(n); } catch { /* left */ } }
    gain(player, "mining", o.xp);
    return wear(player, tool.typeId);
  });
}

// ---------------------------------------------------------------- Woodcutting
/** Leaves that grew there. Leaves a player placed carry the game's persistent mark, so a log house isn't a tree. */
function grownLeaves(b) {
  if (WARTS.has(b.typeId)) return true;
  if (!/_leaves$|^minecraft:azalea_leaves/.test(b.typeId)) return false;
  try { return b.permutation.getState("persistent_bit") !== true; } catch { return false; }
}
function chopped(player, tool, permutation, at, dimension) {
  const log = LOGS[permutation.type.id];
  if (!log) return;
  if (wasPlaced(dimension, at)) return forgetPlaced(dimension, at);
  if (creative(player)) return;
  gain(player, "woodcutting", log.xp);
  if (lucky(player, "woodcutting")) drop(dimension, at, lootOf(permutation, tool));
  if (has(player, "timber") && player.isSneaking && isA(tool, "minecraft:is_axe")) timber(player, tool, log, at, dimension);
}
const LEAF_SIDES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
/** Grown leaves touching these logs, up to `max`. */
function leavesOn(dimension, logs, max) {
  let n = 0;
  for (const l of logs) for (const [x, y, z] of LEAF_SIDES) {
    let b; try { b = dimension.getBlock({ x: l.x + x, y: l.y + y, z: l.z + z }); } catch { continue; }
    if (b && grownLeaves(b) && ++n >= max) return n;
  }
  return n;
}
function timber(player, tool, log, from, dimension) {
  const max = has(player, "forester") ? 128 : 32, same = (b) => LOGS[b.typeId]?.wood === log.wood;
  const logs = spread(dimension, from, max, (b, l) => l.y >= from.y && Math.abs(l.x - from.x) <= 7 && Math.abs(l.z - from.z) <= 7 && same(b) && !wasPlaced(dimension, l));
  if (!logs.length || leavesOn(dimension, logs, 3) < 3) return;   // no leaves that grew here: a house, not a tree
  const roots = has(player, "forester") && log.sapling ? [from, ...logs.filter((l) => l.y === from.y)] : [];
  logs.sort((a, b) => a.y - b.y);
  const felled = [];
  topple(dimension, logs, 2, (b, l) => {
    if (!player.isValid || !same(b)) return player.isValid;
    const perm = b.permutation, loot = lootOf(perm, tool);
    if (held(player)?.typeId !== tool.typeId) return false;
    b.setType("minecraft:air");
    felled.push(l);
    drop(dimension, l, lucky(player, "woodcutting") ? [...loot, ...lootOf(perm, tool)] : loot);
    try { dimension.playSound("dig.wood", mid(l), { volume: 0.7, pitch: 0.8 }); } catch { /* unloaded */ }
    gain(player, "woodcutting", log.xp);
    return wear(player, tool.typeId);
  });
  if (!has(player, "clean_forest")) return;
  system.runTimeout(() => attempt("clean forest", () => {
    clearLeaves(dimension, felled);
    for (const r of roots) plant(dimension, r, log.sapling);
  }), Math.ceil(logs.length / 2) + 3);
}
/** The leaves within 4 steps of the logs that fell go too, and drop what leaves drop. Leaves that touch a log still standing stay. */
function clearLeaves(dimension, felled) {
  const key = (l) => `${l.x},${l.y},${l.z}`, seen = new Set(felled.map(key)), out = [];
  let ring = felled;
  for (let step = 0; step < 4 && ring.length; step++) {
    const next = [];
    for (const at of ring) for (const [x, y, z] of LEAF_SIDES) {
      const l = { x: at.x + x, y: at.y + y, z: at.z + z }, k = key(l);
      if (seen.has(k) || out.length >= 400) continue;
      seen.add(k);
      let b; try { b = dimension.getBlock(l); } catch { continue; }
      if (!b || !grownLeaves(b) || LEAF_SIDES.some(([p, q, r]) => { try { return !!LOGS[dimension.getBlock({ x: l.x + p, y: l.y + q, z: l.z + r })?.typeId]; } catch { return false; } })) continue;
      next.push(l); out.push(l);
    }
    ring = next;
  }
  topple(dimension, out, 12, (b, l) => {
    if (!grownLeaves(b)) return true;
    const loot = lootOf(b.permutation, undefined);
    b.setType("minecraft:air");
    drop(dimension, l, loot);
    return true;
  });
}
function plant(dimension, at, sapling) {
  try {
    const b = dimension.getBlock(at), under = dimension.getBlock({ x: at.x, y: at.y - 1, z: at.z });
    if (b?.isAir && SOIL.test(under?.typeId ?? "")) b.setType(sapling);
  } catch { /* unloaded */ }
}

// ---------------------------------------------------------------- Farming
const ripe = (crop, permutation) => { try { return Number(permutation.getState(crop.age)) >= crop.ripe; } catch { return false; } };
/** A ripe plant was picked: XP and maybe one more. Runebound's own crops are told by food/signals.js instead. */
function reaped(player, crop, at, dimension) {
  gain(player, "farming", crop.ours ? 6 : 4);
  if (lucky(player, "farming")) drop(dimension, at, [new ItemStack(crop.gives, 1)]);
}
function harvested(player, permutation, at, dimension) {
  const crop = CROPS[permutation.type.id];
  if (crop && ripe(crop, permutation) && !creative(player)) reaped(player, crop, at, dimension);
}
onFood("harvest", (player, { ripe: done }) => {
  if (!done || creative(player)) return 0;
  gain(player, "farming", 6);
  return lucky(player, "farming") ? 1 : 0;
});

/** Pick a ripe plant and put it back in the ground young. One of its seeds goes into the soil. */
function replant(player, block, crop, tool) {
  const perm = block.permutation, loot = lootOf(perm, tool), at = { ...block.location }, dimension = block.dimension;
  const seed = loot.find((s) => s.typeId === crop.seed);
  if (seed) { if (seed.amount > 1) seed.amount -= 1; else loot.splice(loot.indexOf(seed), 1); }
  block.setPermutation(perm.withState(crop.age, 0));
  drop(dimension, at, loot);
  if (!creative(player)) reaped(player, crop, at, dimension);
}
/** Right-click on a ripe plant. Returns true when it was picked, so nothing else happens with that click. */
export function onUseCrop(player, block) {
  const crop = cropOf(block.typeId);
  if (!crop || !ripe(crop, block.permutation) || !has(player, "replant") || !mayBuild(player)) return false;
  const reach = has(player, "wide_harvest") ? 1 : 0, from = { ...block.location }, dimension = block.dimension;
  st(player).groundUseTick = system.currentTick;   // a wand in hand doesn't cast with this click
  system.run(() => attempt("replant", () => {
    const tool = held(player);
    for (let x = -reach; x <= reach; x++) for (let z = -reach; z <= reach; z++) {
      let b; try { b = dimension.getBlock({ x: from.x + x, y: from.y, z: from.z + z }); } catch { continue; }
      const c = b && cropOf(b.typeId);
      if (c && ripe(c, b.permutation)) replant(player, b, c, tool);
    }
    dimension.playSound("dig.grass", mid(from));
  }));
  return true;
}
/** Green Thumb: a few spots near the player each second; a crop there grows a stage. One plant gets it about every 2 minutes. */
function greenThumb(player) {
  const l = player.location, dimension = player.dimension;
  for (let i = 0; i < 8; i++) {
    const at = { x: Math.floor(l.x) + Math.floor(Math.random() * 13) - 6, y: Math.floor(l.y) + Math.floor(Math.random() * 5) - 2, z: Math.floor(l.z) + Math.floor(Math.random() * 13) - 6 };
    let b; try { b = dimension.getBlock(at); } catch { continue; }
    const crop = b && cropOf(b.typeId);
    if (!crop || ripe(crop, b.permutation)) continue;
    try {
      b.setPermutation(b.permutation.withState(crop.age, Number(b.permutation.getState(crop.age)) + 1));
      dimension.spawnParticle("minecraft:crop_growth_emitter", { x: at.x + 0.5, y: at.y + 0.5, z: at.z + 0.5 });
    } catch { /* unloaded */ }
  }
}

// ---------------------------------------------------------------- listening
export function onBreak({ player, block, brokenBlockPermutation: permutation, itemStackBeforeBreak: tool }) {
  if (!permutation) return;
  const at = { ...block.location }, dimension = block.dimension;
  attempt("mining", () => mined(player, tool, permutation, at, dimension));
  attempt("woodcutting", () => chopped(player, tool, permutation, at, dimension));
  attempt("farming", () => harvested(player, permutation, at, dimension));
}
export const onPlace = ({ block }) => { if (LOGS[block.typeId] || ORES[block.typeId]?.kind === "debris") markPlaced(block.dimension, block.location); };
/** Once a second for each player. */
export function tickGather(player) {
  if (has(player, "deep_miner") && player.location.y < 0 && player.dimension.id === "minecraft:overworld") haste(player, 60);
  if (has(player, "green_thumb")) attempt("green thumb", () => greenThumb(player));
}
world.afterEvents.playerBreakBlock.subscribe(onBreak);
world.afterEvents.playerPlaceBlock.subscribe(onPlace);
world.beforeEvents.playerInteractWithBlock.subscribe((ev) => {
  if (ev.isFirstEvent === false || !cropOf(ev.block.typeId)) return;
  if (onUseCrop(ev.player, ev.block)) ev.cancel = true;
});
for (const id of ["farming", "mining", "woodcutting"]) ready(id);
export const __test = { ORES, LOGS, CROPS, cropOf, greenThumb, timber, vein, BlockPermutation };
