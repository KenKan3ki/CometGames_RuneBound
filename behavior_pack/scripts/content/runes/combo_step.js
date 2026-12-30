// Fighter rune. How a rune file works: engine/runes.js.
export default {
  id: "combo_step",
  type: "rune",
  kind: "modifier",
  name: "Combo Step",
  description: "If it hits, it counts as two hits toward Finisher.",
  cls: "fighter",
  fits: ["strike"], needs: ["hits"],
  costShare: 0.3,
  spark: [0.83, 0.9, 0.96],
  icon: { glyph: ["cc......", "cc......", "....cc..", "bb..cc..", "......cc", "..bb..cc", "........", "....bb.."], colors: ["#3f5a78", "#8fb0cc", "#d3e6f5", "#ffffff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:iron_nugget"],
  onHit(ctx) {
    if (!ctx.once("combo")) return;
    const s = ctx.state();
    s.combo = (ctx.now - s.comboAt <= 40 ? s.combo : 0) + 2;
    s.comboAt = ctx.now;
    ctx.notify(`§6Combo ${Math.min(3, s.combo)} of 3`, 25);
  },
};
