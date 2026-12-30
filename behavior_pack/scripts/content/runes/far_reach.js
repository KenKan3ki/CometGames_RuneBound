// General rune. How a rune file works: engine/runes.js.
export default {
  id: "far_reach",
  type: "rune",
  kind: "modifier",
  name: "Far Reach",
  description: "The skill reaches twice as far.",
  fits: ["strike", "shot", "move", "area"], needs: ["reach"],
  costShare: 0.3,
  spark: [0.64, 0.85, 1.0],
  icon: { glyph: ["...bcccd", ".....bcc", "....bccc", "...bcb.c", "..bcb..b", ".bcb....", "bcb.....", "ab......"], colors: ["#2456a6", "#4f93e6", "#a4d8ff", "#f2fbff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:spyglass"],
  modify(cast) { cast.mod.rangeMult = (cast.mod.rangeMult ?? 1) * 2; },
};
