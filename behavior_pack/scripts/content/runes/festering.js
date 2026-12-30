// Rogue rune. How a rune file works: engine/runes.js.
export default {
  id: "festering",
  type: "rune",
  kind: "modifier",
  name: "Festering",
  description: "40% more damage to poisoned mobs.",
  cls: "rogue",
  fits: ["strike", "shot", "area"], needs: ["damage"],
  costShare: 0.3,
  spark: [0.82, 0.94, 0.31],
  icon: { glyph: ["..cb....", ".cddb.c.", ".cdcb...", "..bb.cb.", ".c..cdcb", "....cccb", ".cb..bb.", ".bb.c..."], colors: ["#4f7a08", "#8fc21c", "#d2f04e", "#fbffd6"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:rotten_flesh"],
  boost(ctx, mob) {
    let sick; try { sick = mob.getEffect("poison"); } catch { /* gone */ }
    if (!sick) return 1;
    ctx.burst(ctx.v.up(mob.location, 1), "poison", { count: 12, speed: 3, size: 0.13 });
    return 1.4;
  },
};
