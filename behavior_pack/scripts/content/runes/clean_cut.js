// Fighter rune. How a rune file works: engine/runes.js.
export default {
  id: "clean_cut",
  type: "rune",
  kind: "modifier",
  name: "Clean Cut",
  description: "If it kills, you get back every action it cost.",
  cls: "fighter",
  fits: ["strike", "area"], needs: ["damage"],
  paysBack: true,   // does nothing on a scroll that costs nothing (Strike, Guard)
  costShare: 0.3,
  spark: [0.83, 0.9, 0.96],
  icon: { glyph: ["......cd", ".....ccc", "....ccc.", "bb.ccc..", "bcbcc...", ".bcb....", ".bcbb...", "ab..bb.."], colors: ["#3f5a78", "#8fb0cc", "#d3e6f5", "#ffffff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:shears"],
  onKill(ctx) {
    if (!(ctx.paid > 0) || !ctx.once("clean")) return;
    if (!ctx.mod.sub) ctx.gain(ctx.paid);   // a sub used no whole action
    ctx.state().slow = 0;
    ctx.notify("§6Clean Cut: §7your actions are back", 30);
    ctx.sound("random.orb", ctx.player.location, { volume: 0.7, pitch: 1.6 });
  },
};
