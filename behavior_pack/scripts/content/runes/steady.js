// General rune. How a rune file works: engine/runes.js.
export default {
  id: "steady",
  type: "rune",
  kind: "modifier",
  name: "Steady",
  description: "The skill lasts 50% longer.",
  fits: ["aid"], needs: ["lasts"],
  costShare: 0.4,
  spark: [0.66, 0.93, 0.49],
  icon: { glyph: ["..bccb..", ".cb.cbc.", "cb..c.bc", "c...c..c", "c...cccc", "cb....bc", ".cb..bc.", "..bccb.."], colors: ["#2c7a2a", "#55b545", "#a8ec7e", "#f1ffe2"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:brick"],
  modify(cast) { cast.mod.lastMult = (cast.mod.lastMult ?? 1) * 1.5; },
};
