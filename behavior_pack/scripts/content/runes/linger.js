// General rune. How a rune file works: engine/runes.js.
export default {
  id: "linger",
  type: "rune",
  kind: "modifier",
  name: "Linger",
  description: "The spot where it hits keeps hurting mobs for 3 seconds.",
  details: ["It starts under the first mob it hits: 1 heart about twice a second."],
  fits: ["area"], needs: ["hits"],
  costShare: 0.5,
  spark: [0.78, 0.63, 1.0],
  icon: { glyph: ["..bcb...", ".bcdcb..", "..bcb.b.", ".b...bcb", "bcb...b.", ".b.bb...", ".bccccb.", "bccccccb"], colors: ["#4a2390", "#8650e0", "#c8a0ff", "#f7edff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:glowstone_dust"],
  modify(cast) { cast.mod.linger = true; },
};
