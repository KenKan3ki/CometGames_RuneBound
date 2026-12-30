// Necromancer rune. How a rune file works: engine/runes.js.
export default {
  id: "harvest",
  type: "rune",
  kind: "modifier",
  name: "Harvest",
  description: "Each mob it kills gives you 2 more souls.",
  cls: "necromancer",
  fits: ["strike", "shot", "area"], needs: ["damage"],
  costFlat: 1,
  spark: [0.5, 0.94, 0.93],
  icon: { glyph: ["..cccc..", ".ccbbccc", ".cb...cc", "......cb", ".....cb.", "....cb..", "...cb...", "..ab...."], colors: ["#0c5a68", "#1fa6b4", "#7ff0ee", "#eaffff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:iron_hoe"],
  onKill(ctx, mob) {
    if (!ctx.once(`harvest:${mob.id}`)) return;
    ctx.gain(2);
    ctx.notify("§3Harvest: +2 souls", 30);
  },
};
