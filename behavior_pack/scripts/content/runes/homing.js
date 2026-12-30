// General rune. How a rune file works: engine/runes.js.
export default {
  id: "homing",
  type: "rune",
  kind: "modifier",
  name: "Homing",
  description: "The shot turns toward the nearest mob in front of you.",
  details: ["A thrown axe and a spear of bone fly straight at it instead."],
  fits: ["shot"],
  costShare: 0.4,
  spark: [0.5, 0.92, 0.82],
  icon: { glyph: [".bcccb..", "bcb..bb.", "cb....cb", "......cc", "....d.cc", "...bcccc", "....cccb", ".....cb."], colors: ["#0f6660", "#22a896", "#7fead2", "#e9fff9"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:spider_eye"],
  modify(cast) { cast.mod.homing = (cast.mod.homing ?? 0) + 7; },   // degrees a tick
};
