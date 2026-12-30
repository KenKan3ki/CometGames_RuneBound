// General rune. How a rune file works: engine/runes.js.
export default {
  id: "force",
  type: "rune",
  kind: "modifier",
  name: "Force",
  description: "Knocks mobs back hard.",
  fits: ["strike", "shot", "area"], needs: ["hits"],
  costShare: 0.25,
  spark: [0.83, 0.9, 0.96],
  icon: { glyph: ["c...cb..", "cb..ccb.", "ccb.bccb", "ccccbccd", "ccccbccd", "ccb.bccb", "cb..ccb.", "c...cb.."], colors: ["#3f5a78", "#8fb0cc", "#d3e6f5", "#ffffff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:piston"],
  modify(cast) { cast.mod.force = (cast.mod.force ?? 0) + 1.4; },
};
