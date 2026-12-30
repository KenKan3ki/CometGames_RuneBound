// General rune. How a rune file works: engine/runes.js.
export default {
  id: "swell",
  type: "rune",
  kind: "modifier",
  name: "Swell",
  description: "After 10 seconds without a break, the song gets one level stronger.",
  fits: ["song"],
  costShare: 0.4,
  spark: [1.0, 0.89, 0.48],
  icon: { glyph: [".......c", ".....b.c", "...b.c.c", ".b.c.c.d", "bc.c.c.d", "bc.c.c.d", "bc.c.c.c", "ab.b.b.b"], colors: ["#9a5a10", "#e09a24", "#ffe27a", "#fffbe0"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:copper_ingot"],
  modify(cast) { cast.mod.swell = true; },
};
