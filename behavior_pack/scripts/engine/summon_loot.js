// Runebound 0.14.0: the four found Summoner scrolls (John: "Found as loot"). The five crafted Summoner scrolls stay;
// these four have no recipe. Chest chances live in behavior_pack/loot_tables/chests (tools/add_summon_loot.py);
// the bosses drop them here.
import { ItemStack } from "@minecraft/server";

/** Where each scroll turns up, shown in the Grimoire instead of a recipe. */
export const FOUND = {
  summon_imp: "Nether: bastion treasure and ruined portal chests. Always dropped by the Wither.",
  summon_sprite: "Sea: shipwreck, buried treasure and ocean ruin chests. Elder Guardians drop it half the time.",
  thorn_guardian: "Jungle temple, woodland mansion, dungeon and mineshaft chests.",
  rune_sentinel: "Ancient city, stronghold library, end city and trial chamber vault chests. Always dropped by the Warden.",
};
const FOUR = Object.keys(FOUND);
// boss -> [scroll id, chance]; the Ender Dragon drops one of the four at random
const BOSS = {
  "minecraft:wither": ["summon_imp", 1], "minecraft:elder_guardian": ["summon_sprite", 0.5],
  "minecraft:warden": ["rune_sentinel", 1], "minecraft:ender_dragon": [null, 1],
};
export function dropSummonScroll(dead) {
  const b = BOSS[dead?.typeId];
  if (!b || Math.random() >= b[1]) return;
  const id = b[0] ?? FOUR[Math.floor(Math.random() * FOUR.length)];
  try {
    const l = dead.location, at = { x: l.x, y: l.y + 0.5, z: l.z };
    dead.dimension.spawnItem(new ItemStack(`mcrpg:${id}`, 1), at);
  } catch { /* unloaded */ }
}
