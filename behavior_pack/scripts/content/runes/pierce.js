// General rune. How a rune file works: engine/runes.js.
export default {
  id: "pierce",
  type: "rune",
  kind: "modifier",
  name: "Pierce",
  description: "The shot goes through up to 3 mobs before it stops.",
  fits: ["shot"],
  costShare: 0.4,
  spark: [0.83, 0.9, 0.96],
  icon: { glyph: ["......cd", ".b..bccc", ".cbbccc.", ".bcccb..", "..cccb..", ".bcccc..", "bccb.cb.", "ab......"], colors: ["#3f5a78", "#8fb0cc", "#d3e6f5", "#ffffff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:flint"],
  modify(cast) { cast.mod.pierce = (cast.mod.pierce ?? 0) + 3; },
};
