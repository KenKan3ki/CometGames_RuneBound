// General rune. How a rune file works: engine/runes.js.
// Engine/cast.js repeats the skill REPEAT_TICKS later: a mob can't be hurt twice within half a second.
export default {
  id: "twin",
  type: "rune",
  kind: "modifier",
  name: "Twin",
  description: "The skill goes off a second time, half a second later.",
  details: ["You hear a chime and see a gold ring when the second one goes off. It aims where you look then."],
  fits: ["strike", "shot", "area"], needs: ["damage"],
  costShare: 1,
  spark: [1.0, 0.89, 0.48],
  icon: { glyph: ["bccb....", "cddc....", "cddcbccb", "bccbcddc", ".bb.cddc", "....bccb", ".....bb.", "........"], colors: ["#9a5a10", "#e09a24", "#ffe27a", "#fffbe0"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:glow_ink_sac"],
  modify(cast) { cast.twin += 1; },
};
