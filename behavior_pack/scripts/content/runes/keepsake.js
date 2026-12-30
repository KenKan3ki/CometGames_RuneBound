// Rogue rune. How a rune file works: engine/runes.js.
export default {
  id: "keepsake",
  type: "rune",
  kind: "modifier",
  name: "Keepsake",
  description: "A finisher leaves you with 1 combo point.",
  cls: "rogue",
  fits: ["strike", "area", "aid"], needs: ["finisher"],
  costShare: 0.3,
  spark: [1.0, 0.89, 0.48],
  icon: { glyph: ["..bccb..", "..cddc..", "..bccb..", "...cc...", "...cc...", "...ccc..", "...cc...", "...ccc.."], colors: ["#9a5a10", "#e09a24", "#ffe27a", "#fffbe0"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:paper"],
  onHit(ctx) { if (ctx.once("keep")) ctx.addCombo(1); },
};
