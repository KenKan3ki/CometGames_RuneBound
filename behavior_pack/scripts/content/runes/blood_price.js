// Barbarian rune. How a rune file works: engine/runes.js.
export default {
  id: "blood_price",
  type: "rune",
  kind: "modifier",
  name: "Blood Price",
  description: "You pay 1 heart instead of Rage.",
  details: ["In Frenzy it's free, as usual."],
  cls: "barbarian",
  fits: ["strike", "area", "move"],
  costHealth: 2,
  spark: [1.0, 0.48, 0.44],
  icon: { glyph: ["...c....", "..bcb...", "..ccc...", ".bcccb.c", ".cdccc.b", ".cdcccbc", ".bcccb.b", "..bbb..c"], colors: ["#7d1220", "#cc2f3c", "#ff7a70", "#ffe1d8"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:beef"],
  modify() {},
};
