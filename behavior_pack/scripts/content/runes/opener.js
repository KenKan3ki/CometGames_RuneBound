// Rogue rune. How a rune file works: engine/runes.js.
export default {
  id: "opener",
  type: "rune",
  kind: "modifier",
  name: "Opener",
  description: "From behind a mob, or hidden by Vanish, it gives 2 more combo points.",
  cls: "rogue",
  fits: ["strike"], needs: ["hits"],
  costShare: 0.25,
  spark: [0.78, 0.63, 1.0],
  icon: { glyph: ["......cd", ".....ccb", "....ccb.", "b..ccb..", "cbccb...", ".ccb....", "bccc....", "ab.b...."], colors: ["#4a2390", "#8650e0", "#c8a0ff", "#f7edff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:ink_sac"],
  onHit(ctx, mob) { if (ctx.unseenBy(mob) && ctx.once("opener")) ctx.addCombo(2); },
};
