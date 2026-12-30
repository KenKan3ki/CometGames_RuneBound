// General rune. How a rune file works: engine/runes.js.
export default {
  id: "pack",
  type: "rune",
  kind: "modifier",
  name: "Pack",
  description: "Calls two at once. Each has 60% of the health and damage, and together they lock what one would.",
  fits: ["summon"], needs: ["minion"],
  costShare: 0.5,
  spark: [0.9, 0.87, 0.75],
  icon: { glyph: ["bc....cb", "cc....cc", ".cbccbc.", ".cccccc.", ".dccccd.", ".cccccc.", "..caac..", "...cc..."], colors: ["#6e6750", "#b3aa88", "#e6dfc0", "#fffdf0"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:bone_block"],
  modify(cast) { cast.mod.pack = true; },
};
