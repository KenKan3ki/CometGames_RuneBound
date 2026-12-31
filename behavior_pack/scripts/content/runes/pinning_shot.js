// Ranger rune. How a rune file works: engine/runes.js.
export default {
  id: "pinning_shot",
  type: "rune",
  kind: "modifier",
  name: "Pinning Shot",
  description: "Holds the mob it hits in place for 1 second.",
  cls: "ranger",
  fits: ["shot"], needs: ["hits"],
  costShare: 0.4,
  spark: [0.83, 0.9, 0.96],
  icon: { glyph: ["..cccc..", "..cddc..", "..cccc..", "bccccccb", "...cc...", "...cb...", "...cb...", "...b...."], colors: ["#3f5a78", "#8fb0cc", "#d3e6f5", "#ffffff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:tripwire_hook"],
  onHit(ctx, mob) {
    ctx.effect(mob, "slowness", 20, 9); ctx.corners(mob, "steel");
    ctx.wave(ctx.v.up(mob.location, 0.1), "steel", { radius: 0.7, count: 14, speed: 0.1, size: 0.14, life: 0.9 });
    ctx.sound("random.anvil_land", mob.location, { volume: 0.3, pitch: 1.9 });
  },
};
