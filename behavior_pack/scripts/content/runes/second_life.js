// Summoner rune. How a rune file works: engine/runes.js.
export default {
  id: "second_life",
  type: "rune",
  kind: "modifier",
  name: "Second Life",
  description: "The first time it falls, the minion gets back up with half its health.",
  cls: "summoner",
  fits: ["summon"], needs: ["minion"],
  costShare: 0.5,
  spark: [0.66, 0.93, 0.49],
  icon: { glyph: ["...cc...", "..bccb..", ".bccccb.", "b..cc..b", "cb.cc.bc", "ccbccbcc", ".cccccc.", "..bbbb.."], colors: ["#2c7a2a", "#55b545", "#a8ec7e", "#f1ffe2"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:feather"],
  modify(cast) { cast.mod.secondLife = true; },
};
