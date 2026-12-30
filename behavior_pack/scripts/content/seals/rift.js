// Runebound imbue seal: how hits, bursts, kills and the end work is in engine/imbue.js, what a seal file can say in engine/seal_hooks.js.
/** Pull a mob toward a point: harder the farther it is, `most` at most. */
function drag(ctx, e, at, most) {
  const to = ctx.v.sub(at, e.location), far = Math.hypot(to.x, to.z);
  if (e.isValid && far > 1) ctx.push(e, ctx.v.scale(ctx.v.flat(to), Math.min(most, 0.2 + far * 0.25)), 0.15);
}
export default {
  id: "rift",
  type: "seal",
  goesOn: "weapon",
  imbue: "ender",
  carries: "a rift",
  name: "Rift Seal",
  description: "Put it on your class weapon. Look up and right-click to use it: your hits pull the mobs within 4 blocks toward the one you hit, and every 4th one tears open a rift that hurts them twice.",
  icon: { glyph: ["...###..", "..####..", ".#####..", ".######.", "..#####.", "..####..", "..###...", "..##...."], colors: ["#1f6e66", "#e6b8ff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:ender_pearl"],
  details: ["The rift drags in everything within 6 blocks, then closes on whoever is within 3."],
  hit: { damage: 3 },   // on top of the hit itself, in health points (2 = 1 heart), at level 1
  onImbueHit(ctx, mob, foes) {
    for (const e of foes(4)) if (e.id !== mob.id) drag(ctx, e, mob.location, 0.9);
  },
  burst: {
    name: "Rift", damage: 4, radius: 6,
    look(ctx, { at, mid, mobs }) {
      ctx.swirl(ctx.v.up(at, 0.3), "ender", { radius: 1.6, count: 30, speed: 3, size: 0.2, life: 0.7 });
      for (const e of mobs.slice(0, 8)) ctx.streak(ctx.v.up(e.location, 0.8), mid, "ender", { step: 0.4, size: 0.15, life: 0.4 });
      ctx.sound("mob.endermen.portal", at, { volume: 0.8, pitch: 0.6 });
    },
    then(ctx, { at, mid, foes, strike }) {
      for (const e of foes()) drag(ctx, e, at, 1.6);
      ctx.later(14, () => {   // it closes
        ctx.burst(mid, "ender", { count: 26, speed: 6, size: 0.2, life: 0.4 });
        ctx.sound("random.explode", at, { volume: 0.5, pitch: 1.6 });
        strike(foes().filter((e) => ctx.v.dist(e.location, at) <= 3));
      });
    },
  },
};
