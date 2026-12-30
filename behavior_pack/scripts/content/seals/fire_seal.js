// Runebound imbue seal: how hits, bursts, kills and the end work is in engine/imbue.js, what a seal file can say in engine/seal_hooks.js.
export default {
  id: "fire_seal",
  type: "seal",
  goesOn: "weapon",
  imbue: "fire",
  name: "Fire Seal",
  description: "Put it on your class weapon. Look up and right-click to use it: your hits set mobs on fire (Burning), and every 4th one explodes.",
  icon: { glyph: ["...#....", "..##....", "..#+#...", ".#++#.#.", ".#+++##.", "#++++#..", "#+++++#.", ".#####.."], colors: ["#e8590c", "#ffd43b"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:blaze_powder"],
  /** On top of the hit itself, in health points (2 = 1 heart), at level 1. */
  hit: { damage: 4, burn: 3 },
  burst: {
    name: "Explosion", damage: 8, radius: 3.5, hits: { burn: 4 },
    look(ctx, { at, mid, r }) {
      ctx.burst(mid, "fire", { count: 28, speed: 6, size: 0.24, life: 0.5 });
      ctx.wave(ctx.v.up(at, 0.2), "fire", { radius: 0.4, count: 36, speed: r / 0.4, size: 0.2, life: 0.4 });
      ctx.smoke(mid, "fire", { count: 4, size: 0.25, speed: 2, life: 0.7, radius: 0.4, color: [0.35, 0.33, 0.32] });
      ctx.sound("random.explode", at, { volume: 0.8, pitch: 1.3 });
    },
  },
};
