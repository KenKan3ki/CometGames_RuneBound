// Runebound imbue seal: how hits, bursts, kills and the end work is in engine/imbue.js, what a seal file can say in engine/seal_hooks.js.
export default {
  id: "bramble",
  type: "seal",
  goesOn: "weapon",
  imbue: "nature",
  carries: "thorns",
  name: "Bramble Seal",
  description: "Put it on your class weapon. Look up and right-click to use it: your hits hold mobs in place for 1 second, and every 4th one drags the mobs around it together.",
  icon: { glyph: [".#...##.", "..#.##..", "...###..", ".#.##.##", "..###...", ".###....", ".##.#...", "##...#.."], colors: ["#386a2c", "#c2ea9c"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:vine"],
  details: ["The vines hold them for 2 seconds. A fire hit on a held mob sets off Wildfire."],
  /** On top of the hit itself, in health points (2 = 1 heart), at level 1. */
  hit: { damage: 3, slow: [20, 6] },
  burst: {
    name: "Grasping vines", damage: 6, radius: 5, hits: { slow: [40, 6] },
    look(ctx, { at, mid, mobs }) {
      for (const e of mobs.slice(0, 8)) ctx.streak(ctx.v.up(e.location, 0.4), mid, "nature", { step: 0.35, size: 0.16, life: 0.5 });
      ctx.debris(ctx.v.up(at, 0.2), "nature", { count: 16, speed: 4, size: 0.12 });
      ctx.wave(ctx.v.up(at, 0.2), "nature", { radius: 0.4, count: 26, speed: 6, size: 0.18, life: 0.4 });
      ctx.sound("dig.roots", at, { volume: 1, pitch: 0.7 });
    },
    /** Dragged to where it went off, and held there for 2 seconds. */
    then(ctx, { at, mobs }) {
      for (const e of mobs) {
        if (!e.isValid) continue;
        const to = ctx.v.sub(at, e.location), far = Math.hypot(to.x, to.z);
        if (far > 1) ctx.push(e, ctx.v.scale(ctx.v.flat(to), Math.min(1.6, 0.2 + far * 0.25)), 0.2);
      }
    },
  },
};
