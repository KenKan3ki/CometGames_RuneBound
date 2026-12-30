// Bard rune. How a rune file works: engine/runes.js.
export default {
  id: "crowd_pleaser",
  type: "rune",
  kind: "modifier",
  name: "Crowd Pleaser",
  description: "Each mob it hits heals your party within 8 blocks for half a heart, 2 hearts at most.",
  cls: "bard",
  fits: ["strike", "shot", "area"], needs: ["hits"],
  costShare: 0.3,
  spark: [1.0, 0.64, 0.82],
  icon: { glyph: ["........", ".cb..bc.", ".cc..cc.", "........", "cccccccc", "bcddddcb", ".bccccb.", "..bccb.."], colors: ["#8e1f62", "#de4f9e", "#ffa3d2", "#ffeaf6"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:cookie"],
  onHit(ctx, mob) {
    const memo = ctx.mod.memo;
    if ((memo.crowd ?? 0) >= 4 || !ctx.once(`crowd:${mob.id}`)) return;
    memo.crowd = (memo.crowd ?? 0) + 1;
    for (const p of ctx.playersNear(ctx.player.location, 8)) { ctx.heal(p, 1); ctx.rise(p.location, "gold", { count: 6, radius: 0.5, size: 0.1, life: 0.7, color: [1, 0.45, 0.75] }); }
  },
};
