// Runebound imbue seal: how hits, bursts, kills and the end work is in engine/imbue.js, what a seal file can say in engine/seal_hooks.js.
export default {
  id: "wind_seal",
  type: "seal",
  goesOn: "weapon",
  imbue: "wind",
  name: "Wind Seal",
  description: "Put it on your class weapon. Look up and right-click to use it: your hits knock mobs back, and every 4th one launches everything around it into the air.",
  icon: { glyph: ["........", "#####...", "....#...", "######..", "......#.", "#######.", ".....#..", "........"], colors: ["#96f2d7", "#ffffff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:feather", "minecraft:feather"],
  details: ["What it launches also takes the fall."],
  /** On top of the hit itself, in health points (2 = 1 heart), at level 1. */
  hit: { damage: 3, knock: 0.9, up: 0.2 },
  burst: {
    name: "Updraft", damage: 6, radius: 3.5, hits: { knock: 0.3, up: 0.95 },
    look(ctx, { at, r }) {
      ctx.swirl(ctx.v.up(at, 0.2), "wind", { radius: 1.2, count: 26, speed: 2.5, gravity: 5, size: 0.2, life: 0.7 });
      ctx.wave(ctx.v.up(at, 0.2), "wind", { radius: 0.4, count: 32, speed: r / 0.35, size: 0.2, life: 0.35 });
      ctx.sound("breeze_wind_charge.burst", at, { volume: 0.9 });
    },
  },
};
