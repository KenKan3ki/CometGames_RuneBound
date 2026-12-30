// Bard rune. How a rune file works: engine/runes.js.
export default {
  id: "showstopper",
  type: "rune",
  kind: "modifier",
  name: "Showstopper",
  description: "Each mob it kills gives back 10 Inspiration.",
  cls: "bard",
  fits: ["area", "shot"], needs: ["damage"],
  costShare: 0.3,
  spark: [1.0, 0.64, 0.82],
  icon: { glyph: ["...cc...", "...cc...", "cccddccc", ".ccddcc.", "..cccc..", ".cccccc.", ".cb..bc.", "cb....bc"], colors: ["#8e1f62", "#de4f9e", "#ffa3d2", "#ffeaf6"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:firework_rocket"],
  onKill(ctx, mob) {
    if (!ctx.once(`show:${mob.id}`)) return;
    ctx.gain(10);
    ctx.notify("§dShowstopper: +10 Inspiration", 30);
    ctx.sound("firework.twinkle", ctx.player.location, { volume: 0.8 });
  },
};
