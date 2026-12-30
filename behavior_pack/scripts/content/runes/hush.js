// General rune. How a rune file works: engine/runes.js.
export default {
  id: "hush",
  type: "rune",
  kind: "modifier",
  name: "Hush",
  description: "The song uses half the Inspiration and reaches half as far.",
  fits: ["song"],
  priceMult: 0.5,
  spark: [0.64, 0.85, 1.0],
  icon: { glyph: ["...bb...", "..bccb..", "..cddc..", "..cccc..", ".bccccb.", ".cccccc.", "bbbbbbbb", "...cc..."], colors: ["#2456a6", "#4f93e6", "#a4d8ff", "#f2fbff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:white_wool"],
  modify(cast) { cast.mod.areaMult = (cast.mod.areaMult ?? 1) * 0.5; },
};
