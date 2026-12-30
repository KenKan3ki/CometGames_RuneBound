// General rune. How a rune file works: engine/runes.js.
export default {
  id: "widen",
  type: "rune",
  kind: "modifier",
  name: "Widen",
  description: "The skill covers a 50% bigger area.",
  fits: ["area", "song", "aid"], needs: ["radius"],
  costShare: 0.5,
  spark: [0.66, 0.93, 0.49],
  icon: { glyph: ["ccb..bcc", "cb....bc", "b.bccb.b", "..cddc..", "..cddc..", "b.bccb.b", "cb....bc", "ccb..bcc"], colors: ["#2c7a2a", "#55b545", "#a8ec7e", "#f1ffe2"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:bowl"],
  modify(cast) { cast.mod.areaMult = (cast.mod.areaMult ?? 1) * 1.5; },
};
