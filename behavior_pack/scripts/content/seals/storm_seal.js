// Runebound imbue seal: how hits, bursts, kills and the end work is in engine/imbue.js, what a seal file can say in engine/seal_hooks.js.
export default {
  id: "storm_seal",
  type: "seal",
  goesOn: "weapon",
  imbue: "storm",
  name: "Storm Seal",
  description: "Put it on your class weapon. Look up and right-click to use it: your hits add a jolt of lightning, and every 4th one jumps to 4 more mobs.",
  icon: { glyph: ["....##..", "...##...", "..##....", ".#####..", "....##..", "...##...", "..##....", ".#......"], colors: ["#f59f00", "#fff3bf"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:lightning_rod"],
  /** On top of the hit itself, in health points (2 = 1 heart), at level 1. */
  hit: { damage: 6 },
  burst: {
    name: "Chain lightning", damage: 7, radius: 6, most: 5,
    look(ctx, { at, mid, mobs }) {
      let from = mid;
      for (const e of mobs) {
        const to = ctx.v.up(e.location, 1);
        ctx.streak(from, to, "storm", { step: 0.25, size: 0.2, life: 0.35 });
        ctx.burst(to, "storm", { count: 14, speed: 5, size: 0.18, life: 0.3 });
        from = to;
      }
      ctx.wave(ctx.v.up(at, 0.2), "storm", { radius: 0.4, count: 20, speed: 5, size: 0.16, life: 0.3 });
      ctx.sound("ambient.weather.lightning.impact", at, { volume: 0.5, pitch: 1.4 });
    },
  },
};
