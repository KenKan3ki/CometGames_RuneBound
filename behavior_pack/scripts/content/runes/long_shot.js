// Ranger rune. How a rune file works: engine/runes.js.
export default {
  id: "long_shot",
  type: "rune",
  kind: "modifier",
  name: "Long Shot",
  description: "40% more damage to mobs more than 16 blocks away.",
  cls: "ranger",
  fits: ["shot"], needs: ["damage"],
  costShare: 0.3,
  spark: [0.66, 0.93, 0.49],
  icon: { glyph: ["....bccd", ".....bcc", "....b.cc", "...b..b.", "..b.....", "ccb.....", "dcc.....", "bcc....."], colors: ["#2c7a2a", "#55b545", "#a8ec7e", "#f1ffe2"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:arrow"],
  boost(ctx, mob) {
    if (ctx.v.dist(ctx.player.location, mob.location) <= 16) return 1;
    ctx.burst(ctx.v.up(mob.location, 1.2), "gold", { count: 10, speed: 3, size: 0.12 });
    ctx.notify("§aLong Shot!", 25);
    return 1.4;
  },
};
