// General rune. How a rune file works: engine/runes.js.
export default {
  id: "shared_light",
  type: "rune",
  kind: "modifier",
  name: "Shared Light",
  description: "Also reaches the party member nearest to the first one.",
  details: ["With no other player near, it reaches your nearest pet or minion."],
  fits: ["aid"], needs: ["one"],
  costShare: 0.5,
  spark: [1.0, 0.89, 0.48],
  icon: { glyph: [".cc.....", "cddc....", "cddcb...", ".cc.cb..", ".....cc.", "....cddc", "....cddc", ".....cc."], colors: ["#9a5a10", "#e09a24", "#ffe27a", "#fffbe0"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:torch"],
  modify(cast) { cast.mod.shared = true; },
};
