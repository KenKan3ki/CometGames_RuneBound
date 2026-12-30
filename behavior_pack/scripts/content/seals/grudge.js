// Runebound seal, always on while you wear it. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "grudge",
  type: "seal",
  goesOn: "armor",
  name: "Grudge",
  description: "Put it on a piece of armor. The mob that last hurt you takes 20% more damage from you for 10 seconds.",
  icon: { glyph: ["#......#", "##....##", ".##..##.", ".###.##.", ".##..##.", "........", "..####..", ".#....#."], colors: ["#5a1a22", "#ffb04a"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:fermented_spider_eye"],
  details: ["The one who shot the arrow counts too. Your weapon, arrows and skills all count.", "On two pieces it still counts once."],
  onHurt(ctx, damage, by) {
    if (!by?.isValid || !ctx.isFoe(by) || !(damage > 0)) return;
    const s = ctx.state();
    if (s.grudge?.id !== by.id || s.grudge.until < ctx.now) ctx.burst(ctx.v.up(by.location, 1.9), "fire", { count: 6, speed: 1, size: 0.12, life: 0.6, color: [0.8, 0.1, 0.1] });
    s.grudge = { id: by.id, until: ctx.now + 200 };
  },
  extraDamage(ctx, mob, hit) { const g = ctx.state().grudge; return g?.id === mob.id && g.until >= ctx.now ? hit.damage * 0.2 : 0; },
};
