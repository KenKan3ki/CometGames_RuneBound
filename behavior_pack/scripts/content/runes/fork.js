// General rune. How a rune file works: engine/runes.js.
export default {
  id: "fork",
  type: "rune",
  kind: "modifier",
  name: "Fork",
  description: "When the shot hits a mob, two smaller shots split off and fly on.",
  details: ["Each one deals 60% of the damage."],
  fits: ["shot"],
  costShare: 0.5,
  spark: [0.66, 0.93, 0.49],
  icon: { glyph: ["cc....cc", "ccb..bcc", ".bcbbcb.", "..bccb..", "...cc...", "...cc...", "...bb...", "...ab..."], colors: ["#2c7a2a", "#55b545", "#a8ec7e", "#f1ffe2"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:prismarine_crystals"],
  modify(cast) { cast.mod.forks = (cast.mod.forks ?? 0) + 1; },
};
