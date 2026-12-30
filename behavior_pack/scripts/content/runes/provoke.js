// Vanguard rune. How a rune file works: engine/runes.js.
export default {
  id: "provoke",
  type: "rune",
  kind: "modifier",
  name: "Provoke",
  description: "Mobs it hits are taunted for 10 seconds and get Weakness for 5 seconds.",
  cls: "vanguard",
  fits: ["strike", "area", "move"], needs: ["hits"],
  costShare: 0.25,
  spark: [1.0, 0.48, 0.44],
  icon: { glyph: ["cc....cc", "ccb..bcc", ".ccbbcc.", ".b.cc.b.", ".cc..cc.", ".dc..cd.", "........", "bccccccb"], colors: ["#7d1220", "#cc2f3c", "#ff7a70", "#ffe1d8"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:poppy"],
  onHit(ctx, mob) {
    ctx.taunt(mob, 200);
    ctx.effect(mob, "weakness", 100, 0);
    ctx.burst(ctx.v.up(mob.location, 2), "gold", { count: 8, speed: 1.5, size: 0.12, color: [0.95, 0.2, 0.15] });
  },
};
