// General rune. How a rune file works: engine/runes.js.
export default {
  id: "execute",
  type: "rune",
  kind: "modifier",
  name: "Execute",
  description: "Double damage to mobs under 30% health.",
  fits: ["strike", "shot", "area"], needs: ["damage"],
  costShare: 0.4,
  spark: [1.0, 0.48, 0.44],
  icon: { glyph: [".bccccb.", "bccccccc", "caaccaac", "caaccaac", "bccaaccb", ".cccccc.", ".c.cc.c.", ".b.bb.b."], colors: ["#7d1220", "#cc2f3c", "#ff7a70", "#ffe1d8"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:iron_axe"],
  boost(ctx, mob, { hp, max }) {
    if (hp / max >= 0.3) return 1;
    ctx.burst(ctx.v.up(mob.location, 1.2), "gold", { count: 14, speed: 4, size: 0.14, color: [0.9, 0.1, 0.15] });
    ctx.notify("§cExecute!", 25);
    return 2;
  },
};
