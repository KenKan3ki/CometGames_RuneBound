// Necromancer rune. How a rune file works: engine/runes.js.
export default {
  id: "blight",
  type: "rune",
  kind: "modifier",
  name: "Blight",
  description: "Mobs it hits are cursed for 4 seconds: they take 50% more damage from you and your risen.",
  cls: "necromancer",
  fits: ["strike", "shot", "area"], needs: ["hits"],
  costFlat: 1,
  spark: [0.78, 0.63, 1.0],
  icon: { glyph: [".b.cc.b.", "..cccc..", "bcaccacb", ".cccccc.", ".cbaabc.", "..cccc..", ".b.cc.b.", "b..bb..b"], colors: ["#4a2390", "#8650e0", "#c8a0ff", "#f7edff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:fermented_spider_eye"],
  onHit(ctx, mob) {
    if (!mob.isValid || ctx.isCursed(mob)) return;
    ctx.curse(mob, 80);
    ctx.wave(ctx.v.up(mob.location, 1), "void", { radius: 0.6, count: 20, speed: 1.2, size: 0.13, life: 0.7 });
  },
};
