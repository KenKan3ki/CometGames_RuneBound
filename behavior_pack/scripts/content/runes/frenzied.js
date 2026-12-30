// Barbarian rune. How a rune file works: engine/runes.js.
export default {
  id: "frenzied",
  type: "rune",
  kind: "modifier",
  name: "Frenzied",
  description: "In Frenzy, the skill goes off twice.",
  cls: "barbarian",
  fits: ["strike", "shot", "area"], needs: ["damage"],
  costShare: 0.2,
  spark: [1.0, 0.71, 0.24],
  icon: { glyph: ["b.c..c.b", ".bcbbcb.", "cbccccbc", ".ccddcc.", ".ccddcc.", "cbccccbc", ".bcbbcb.", "b.c..c.b"], colors: ["#a32c08", "#ee6a1a", "#ffb53c", "#fff3b0"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:blaze_powder"],
  modify(cast) { if (cast.ctx.frenzied) cast.twin += 1; },
};
