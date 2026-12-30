// General rune. How a rune file works: engine/runes.js.
export default {
  id: "ricochet",
  type: "rune",
  kind: "modifier",
  name: "Ricochet",
  description: "The shot bounces off blocks, twice.",
  fits: ["shot"],
  costShare: 0.4,
  spark: [0.64, 0.85, 1.0],
  icon: { glyph: ["........", "cb....cc", "ccb..bcd", ".ccb.cb.", "..ccbc..", "...ccb..", "bbbccbbb", "aaaaaaaa"], colors: ["#2456a6", "#4f93e6", "#a4d8ff", "#f2fbff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:honey_bottle"],
  modify(cast) { cast.mod.bounces = (cast.mod.bounces ?? 0) + 2; },
};
