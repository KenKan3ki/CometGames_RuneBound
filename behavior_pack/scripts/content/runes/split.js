// General rune. How a rune file works: engine/runes.js.
export default {
  id: "split",
  type: "rune",
  kind: "modifier",
  name: "Split",
  description: "Three shots fly out at once in a spread. Each one deals 60% of the damage.",
  fits: ["shot"],
  costShare: 0.6,
  spark: [0.64, 0.85, 1.0],
  icon: { glyph: ["c..cc..c", "cb.cc.bc", ".c.cc.c.", ".cbccbc.", "..cccc..", "...cc...", "...bb...", "...ab..."], colors: ["#2456a6", "#4f93e6", "#a4d8ff", "#f2fbff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:prismarine_shard"],
  modify(cast) { cast.angles = [-12, 0, 12]; cast.power *= 0.6; },
};
