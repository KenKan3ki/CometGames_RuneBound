// Runebound seal, always on while you hold the weapon. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "momentum",
  type: "seal",
  goesOn: "weapon",
  name: "Momentum",
  description: "Put it on your class weapon. Each hit in a row on the same mob deals 5% more damage, up to 25%.",
  icon: { glyph: ["#..#....", "##.##...", ".##.##..", "..##.##.", "..##.##.", ".##.##..", "##.##...", "#..#...."], colors: ["#cf4298", "#fff0f8"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:sugar"],
  details: ["Your weapon, arrows and skills all count. A mob counts once every half second.", "Stop for 5 seconds or hit another mob, and it starts over."],
  extraDamage(ctx, mob, hit) {
    // a round is half a second: a skill that hits a crowd keeps a count for each mob in it
    const s = ctx.state(), now = ctx.now, m = (s.momentum ??= { at: -999, hits: new Map(), before: new Map() });
    if (now - m.at >= 10) { m.before = now - m.at <= 100 ? m.hits : new Map(); m.hits = new Map(); m.at = now; }
    if (!m.hits.has(mob.id)) {
      const n = Math.min(5, (m.before.get(mob.id) ?? -1) + 1);
      m.hits.set(mob.id, n);
      if (n === 5 && m.before.get(mob.id) === 4) ctx.notify("§dMomentum: §7full, 25% more damage");
    }
    return hit.damage * 0.05 * m.hits.get(mob.id);
  },
};
