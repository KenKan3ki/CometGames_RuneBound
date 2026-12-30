// Cleric rune. How a rune file works: engine/runes.js.
export default {
  id: "zeal",
  type: "rune",
  kind: "modifier",
  name: "Zeal",
  description: "The most hurt party member near you heals 30% of the damage. That can be you.",
  cls: "cleric",
  fits: ["strike", "shot", "area"], needs: ["damage"],
  costShare: 0.4,
  spark: [1.0, 0.89, 0.48],
  icon: { glyph: ["...cc...", "b..cc..b", ".b.cc.b.", ".bccccb.", "cccddccc", "cccddccc", "..bccb..", "...cc..."], colors: ["#9a5a10", "#e09a24", "#ffe27a", "#fffbe0"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:golden_carrot"],
  onDamage(ctx, mob, dealt) {
    let best, low = 1;
    for (const p of ctx.playersNear(ctx.player.location, 12)) {
      const h = p.getComponent("minecraft:health"), r = h ? h.currentValue / (h.effectiveMax || 20) : 1;
      if (r < low) { best = p; low = r; }
    }
    if (!best) return;
    ctx.heal(best, dealt * 0.3);
    ctx.streak(ctx.v.up(mob.location, 1), ctx.v.up(best.location, 1), "holy", { step: 0.5, size: 0.11 });
  },
};
