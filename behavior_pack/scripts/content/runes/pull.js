// General rune. How a rune file works: engine/runes.js.
export default {
  id: "pull",
  type: "rune",
  kind: "modifier",
  name: "Pull",
  description: "Drags mobs toward the middle.",
  fits: ["area"], needs: ["hits"],
  costShare: 0.3,
  spark: [0.78, 0.63, 1.0],
  icon: { glyph: ["c......c", ".cb..bc.", ".bccbcb.", "...dd...", "...dd...", ".bcbccb.", ".cb..bc.", "c......c"], colors: ["#4a2390", "#8650e0", "#c8a0ff", "#f7edff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:fishing_rod"],
  modify(cast) { cast.mod.pull = true; },
};
