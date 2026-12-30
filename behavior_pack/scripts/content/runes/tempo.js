// Fighter rune. How a rune file works: engine/runes.js.
export default {
  id: "tempo",
  type: "rune",
  kind: "modifier",
  name: "Tempo",
  description: "Use another technique within 1.5 seconds and it costs nothing.",
  details: ["A free technique can't make the next one free too."],
  cls: "fighter",
  fits: ["strike"],
  costShare: 0.5,
  spark: [1.0, 0.89, 0.48],
  icon: { glyph: ["cc..cc..", "bcc.bcc.", ".bcc.bcc", "..bcd.bc", "..bcd.bc", ".bcc.bcc", "bcc.bcc.", "cc..cc.."], colors: ["#9a5a10", "#e09a24", "#ffe27a", "#fffbe0"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:gold_nugget"],
  onCast(ctx) {
    if (ctx.tempoUsed) return;
    ctx.state().tempoUntil = ctx.now + 30;
    ctx.notify("§6Tempo: §7the next technique is free", 30);
  },
};
