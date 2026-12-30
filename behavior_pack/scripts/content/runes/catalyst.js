// Mage rune. How a rune file works: engine/runes.js.
export default {
  id: "catalyst",
  type: "rune",
  kind: "modifier",
  name: "Catalyst",
  description: "If it sets off an element reaction, the reaction is twice as strong.",
  details: ["Reactions: hit a wet mob with frost, a chilled mob with fire, and so on."],
  cls: "mage",
  fits: ["strike", "shot", "area"], needs: ["hits"],
  costShare: 0.3,
  spark: [0.78, 0.63, 1.0],
  icon: { glyph: ["..cccc..", "...cc...", "...cc...", "..bccb..", ".bcddcb.", "bcddcccb", "cccccccc", ".bccccb."], colors: ["#4a2390", "#8650e0", "#c8a0ff", "#f7edff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:nether_wart"],
  modify(cast) { cast.mod.catalyst = true; },
};
