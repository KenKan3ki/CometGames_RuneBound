// Runebound seal, always on while you hold the weapon. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "huntsman",
  type: "seal",
  goesOn: "weapon",
  name: "Huntsman",
  description: "Put it on your class weapon. After a kill, your next hit within 5 seconds deals 50% more damage.",
  icon: { glyph: ["#.#..#.#", "#.#..#.#", ".##..##.", "..####..", "#######.", "..####..", "..####..", "...##..."], colors: ["#7c4e2a", "#ffe9c6"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:rabbit_foot"],
  details: ["A skill that hits several mobs at once deals more to all of them.", "Kills by your minions and risen count too."],
  onKill(ctx) { ctx.state().hunt = { from: ctx.now + 1, until: ctx.now + 100, used: 0 }; },
  extraDamage(ctx, mob, hit) {
    const h = ctx.state().hunt, now = ctx.now;
    if (!h || now < h.from || now > h.until || (h.used && now > h.used + 1)) return 0;   // one hit can take two ticks to come in
    h.used ||= now;
    ctx.burst(ctx.v.up(mob.location, 1.1), "gold", { count: 10, speed: 3, size: 0.13, life: 0.45 });
    return hit.damage * 0.5;
  },
};
