// General rune. How a rune file works: engine/runes.js.
export default {
  id: "mark",
  type: "rune",
  kind: "modifier",
  name: "Mark",
  description: "Mobs it hits take 25% more damage from your skills for 8 seconds.",
  details: ["A gold ring floats over a marked mob."],
  fits: ["strike", "shot", "area"], needs: ["hits"],
  costShare: 0.25,
  spark: [1.0, 0.89, 0.48],
  icon: { glyph: ["...cc...", ".bccccb.", ".cb..bc.", "cc.dd.cc", "cc.dd.cc", ".cb..bc.", ".bccccb.", "...cc..."], colors: ["#9a5a10", "#e09a24", "#ffe27a", "#fffbe0"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:target"],
  modify(cast) { cast.mod.mark = true; },
};
