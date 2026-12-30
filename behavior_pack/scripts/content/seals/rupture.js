// Runebound seal, always on while you hold the weapon. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "rupture",
  type: "seal",
  goesOn: "weapon",
  name: "Rupture",
  description: "Put it on your class weapon. Hit a mob while you fall, and it bleeds: half a heart a second for 4 seconds.",
  icon: { glyph: ["...##...", ".######.", "...##...", "...##...", "+..##..+", "+..##..+", "...##...", "+...#..+"], colors: ["#7a5546", "#f0dcc8"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:pointed_dripstone"],
  details: ["A small jump is enough. Your weapon, arrows and skills all count.", "One wound at a time on each mob."],
  extraDamage(ctx, mob) {
    if (!ctx.falling || ctx.recently("rupture", mob, 80)) return 0;
    ctx.remember("rupture", mob);
    ctx.with({ power: 1, mod: {} }).bleed(mob, 4);
    ctx.burst(ctx.v.up(mob.location, 1), "fire", { count: 12, speed: 3, size: 0.13, life: 0.5, color: [0.75, 0.05, 0.08] });
    return 0;
  },
};
