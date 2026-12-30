// General rune. How a rune file works: engine/runes.js.
export default {
  id: "overflow",
  type: "rune",
  kind: "modifier",
  name: "Overflow",
  description: "Healing past full health becomes extra hearts, 4 at most.",
  fits: ["aid"], needs: ["heal"],
  costShare: 0.3,
  spark: [1.0, 0.89, 0.48],
  icon: { glyph: ["c.c..c.c", ".c.cc.c.", "cccccccc", "cddccccc", ".cccccb.", "..bccb..", "...cc...", "..bccb.."], colors: ["#9a5a10", "#e09a24", "#ffe27a", "#fffbe0"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:glass_bottle"],
  modify(cast) { cast.mod.overflow = true; },
};
