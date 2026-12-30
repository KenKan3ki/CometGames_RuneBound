// Barbarian rune. How a rune file works: engine/runes.js.
export default {
  id: "carnage",
  type: "rune",
  kind: "modifier",
  name: "Carnage",
  description: "Mobs it hits bleed for 3 seconds: half a heart a second.",
  cls: "barbarian",
  fits: ["strike", "shot", "area"], needs: ["hits"],
  costShare: 0.3,
  spark: [1.0, 0.48, 0.44],
  icon: { glyph: ["cb..cb..", "ccb.ccb.", ".cc..cc.", ".ccb.ccb", "..cc..cc", "..cd..cd", "..bc..bc", "...b...b"], colors: ["#7d1220", "#cc2f3c", "#ff7a70", "#ffe1d8"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:stone_axe"],
  onHit(ctx, mob) {
    const bleed = ctx.with({ mod: { sure: true, memo: {} }, power: 1 });
    for (let k = 1; k <= 3; k++) ctx.later(k * 20 - 5, () => {
      if (!mob.isValid) return;
      bleed.hurt(mob, 1, "entityAttack", "steel");
      ctx.burst(ctx.v.up(mob.location, 1), "gold", { count: 6, speed: 1.4, size: 0.09, life: 0.35, color: [0.7, 0.05, 0.05] });
    });
  },
};
