// Necromancer rune. How a rune file works: engine/runes.js.
export default {
  id: "grave_gift",
  type: "rune",
  kind: "modifier",
  name: "Grave Gift",
  description: "The first mob it kills gets up at once as your risen, for 20 seconds.",
  cls: "necromancer",
  fits: ["strike", "shot", "area"], needs: ["damage"],
  costFlat: 2,
  spark: [0.5, 0.94, 0.93],
  icon: { glyph: ["..bccb..", ".bccccb.", ".cb..bc.", ".c.dd.c.", ".c.dd.c.", ".cb..bc.", ".cccccc.", "bbbbbbbb"], colors: ["#0c5a68", "#1fa6b4", "#7ff0ee", "#eaffff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:soul_sand"],
  onKill(ctx, mob) { if (ctx.once("gift")) ctx.riseAgain(mob, 400); },
};
