// Cleric rune. How a rune file works: engine/runes.js.
export default {
  id: "devotion",
  type: "rune",
  kind: "modifier",
  name: "Devotion",
  description: "Heals 15% less, but fills your Faith 50% more.",
  cls: "cleric",
  fits: ["aid"], needs: ["heal"],
  spark: [1.0, 0.89, 0.48],
  icon: { glyph: [".cc..cc.", "cccccccc", "ccc..ccc", "cc.dd.cc", ".c.dd.c.", "..c..c..", "...cc...", "...bb..."], colors: ["#9a5a10", "#e09a24", "#ffe27a", "#fffbe0"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:bread"],
  modify(cast) { cast.mod.healMult = (cast.mod.healMult ?? 1) * 0.85; cast.mod.faithMult = 1.5; },
};
