// 0.47.0 How strong the summons and the risen are, and how they grow with their player (engine/helper_growth.js).
// John, Dec 26: "is it normal that a summon cant even beat a zombie in a 1v1? Same thing with a risen zombie". So each of them
// beats a normal zombie by itself with about half its health left, at the start and at every step the enemies grow.
// health and hit are health points (2 = a heart) and the same as in its entity file; tools/t_helpers.mjs checks both, and the fights.
// script: the add-on's scripts land its hits (helper_fight.js, helper_bolts.js, beasts.js), so its file holds no number for them.
// file: what the game itself deals where our files can't say it (a risen's arrow is Minecraft's own); the rest is added when it hits.
const arrows = { health: 28, hit: 6, file: 3 }, fists = { health: 28, hit: 5 };
/** @type {Record<string, { health: number, hit: number, file?: number, script?: boolean }>} */
export const HELPERS = {
  "mcrpg:spirit_wolf": { health: 24, hit: 6, script: true },
  "mcrpg:wisp": { health: 28, hit: 5, script: true },
  "mcrpg:stone_golem": { health: 60, hit: 10, script: true },
  "mcrpg:ember_imp": { health: 28, hit: 6, script: true },
  "mcrpg:frost_sprite": { health: 28, hit: 7, script: true },
  "mcrpg:thorn_guardian": { health: 50, hit: 6, script: true },
  "mcrpg:rune_sentinel": { health: 36, hit: 7, script: true },
  // 0.48.0. The dragon's hit is one of the two bursts its breath makes in a second (beasts.js); the manta only carries you
  "mcrpg:spindle_spider": { health: 32, hit: 6, script: true },
  "mcrpg:storm_raven": { health: 28, hit: 8, script: true },
  "mcrpg:crystal_beetle": { health: 44, hit: 5, script: true },
  "mcrpg:frost_mammoth": { health: 90, hit: 20, script: true },
  "mcrpg:spirit_dragon": { health: 120, hit: 10, script: true },
  "mcrpg:sky_manta": { health: 40, hit: 0 },
  // 0.52.0. The Ranger's hawk once it's tamed (its hawk_tame group); a wild one keeps 10 and 3
  "mcrpg:hawk": { health: 28, hit: 5, script: true },
  "mcrpg:risen_zombie": fists, "mcrpg:risen_drowned": fists, "mcrpg:risen_zombie_villager": fists, "mcrpg:risen_husk": fists,
  "mcrpg:risen_zombified_piglin": { health: 24, hit: 7 },
  "mcrpg:risen_wither_skeleton": { health: 24, hit: 6 },
  "mcrpg:risen_spider": fists, "mcrpg:risen_cave_spider": fists,
  "mcrpg:risen_skeleton": arrows, "mcrpg:risen_stray": arrows, "mcrpg:risen_bogged": arrows, "mcrpg:risen_parched": arrows,
  "mcrpg:risen_creeper": { health: 20, hit: 0 },   // its bang: necro.js BLAST
};
