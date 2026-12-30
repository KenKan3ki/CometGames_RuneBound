// Runebound imbue seal: how hits, bursts, kills and the end work is in engine/imbue.js, what a seal file can say in engine/seal_hooks.js.
export default {
  id: "water_seal",
  type: "seal",
  goesOn: "weapon",
  imbue: "water",
  name: "Water Seal",
  description: "Put it on your class weapon. Look up and right-click to use it: your hits soak mobs (Wet), and every 4th one is a wave that throws them back and heals you.",
  icon: { glyph: ["...#....", "..#+#...", "..#+#...", ".#+++#..", "#+++++#.", "#+++++#.", ".#+++#..", "..###..."], colors: ["#1864ab", "#a5d8ff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:prismarine_shard"],
  details: ["The wave heals you and your party within 6 blocks for 1 heart."],
  /** On top of the hit itself, in health points (2 = 1 heart), at level 1. */
  hit: { damage: 3 },
  burst: {
    name: "Tidal wave", damage: 6, radius: 4, hits: { knock: 1.1, up: 0.25 },
    look(ctx, { at, mid, r }) {
      for (const k of [0, 3]) ctx.later(k, () => ctx.wave(ctx.v.up(at, 0.2 + k * 0.1), "water", { radius: 0.4, count: 40, speed: r / 0.5, size: 0.24, life: 0.5, which: k ? "core" : "trail" }));
      ctx.burst(mid, "water", { count: 22, speed: 5, size: 0.18, life: 0.6, gravity: -8 });
      ctx.sound("random.splash", at, { volume: 1, pitch: 0.7 });
    },
    /** One heart for you and your party. */
    then(ctx) {
      for (const p of ctx.playersNear(ctx.player.location, 6)) { ctx.heal(p, 2); ctx.rise(ctx.v.up(p.location, 0.2), "water", { count: 8, radius: 0.5, size: 0.12, life: 0.7 }); }
    },
  },
};
