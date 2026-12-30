// Bard rune. How a rune file works: engine/runes.js.
export default {
  id: "harmony",
  type: "rune",
  kind: "modifier",
  name: "Harmony",
  description: "20% stronger for each song you have playing.",
  cls: "bard",
  fits: ["strike", "shot", "area", "aid"], needs: ["damage", "heal"],
  costShare: 0.25,
  spark: [1.0, 0.64, 0.82],
  icon: { glyph: ["..cccccc", "..cccccc", "..c....c", "..c....c", "..c....c", "bcc..bcc", "cdc..cdc", "bcb..bcb"], colors: ["#8e1f62", "#de4f9e", "#ffa3d2", "#ffeaf6"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:string"],
  modify(cast) {
    const more = 1 + 0.2 * cast.ctx.songsPlaying();
    cast.power *= more;
    cast.mod.healMult = (cast.mod.healMult ?? 1) * more;
  },
};
