// General rune. How a rune file works: engine/runes.js.
export default {
  id: "lifebond",
  type: "rune",
  kind: "modifier",
  name: "Lifebond",
  description: "While it is within 8 blocks, your summon takes a third of the damage you take.",
  fits: ["summon"], needs: ["minion"],
  costShare: 0.4,
  spark: [1.0, 0.64, 0.82],
  icon: { glyph: [".cc..cc.", "cddccccc", "cdcccccc", "cccccccb", ".cccccb.", "..cccb..", "...cb...", "...b...."], colors: ["#8e1f62", "#de4f9e", "#ffa3d2", "#ffeaf6"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:apple"],
  modify(cast) { cast.mod.lifebond = true; },
};
