// General rune. How a rune file works: engine/runes.js.
export default {
  id: "dust_trail",
  type: "rune",
  kind: "modifier",
  name: "Dust Trail",
  description: "You leave dust where you pass. Mobs in it are slowed for 3 seconds.",
  fits: ["move"],
  costShare: 0.3,
  spark: [0.87, 0.65, 0.36],
  icon: { glyph: ["......cc", ".....bcd", "...b..cb", "..bcb...", ".b.b.b..", "bcb.bcb.", ".b...b..", "b..b...."], colors: ["#5a3414", "#a5682c", "#dfa75c", "#ffeac4"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:gunpowder"],
  onCast(ctx) {
    const { v } = ctx, points = [{ ...ctx.center }];
    const add = () => {   // fill the gap from the last point, so a teleport leaves a trail too
      const from = points[points.length - 1], to = ctx.player.location, d = v.dist(from, to);
      for (let k = 1; k <= Math.min(12, Math.floor(d / 1.2)); k++) points.push(v.add(from, v.scale(v.sub(to, from), Math.min(1, (k * 1.2) / d))));
    };
    for (let t = 1; t <= 13; t += 2) ctx.later(t, add);
    for (let t = 4; t <= 64; t += 6) ctx.later(t, () => points.forEach((p, k) => {
      if ((k + t) % 2 === 0) ctx.smoke(v.up(p, 0.2), "earth", { count: 3, speed: 0.5, size: 0.2, radius: 0.5, life: 0.7, color: [0.66, 0.55, 0.38] });
      for (const e of ctx.mobsNear(p, 1.6)) ctx.effect(e, "slowness", 40, 2);
    }));
  },
};
