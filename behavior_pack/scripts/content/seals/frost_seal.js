// Runebound imbue seal: how hits, bursts, kills and the end work is in engine/imbue.js, what a seal file can say in engine/seal_hooks.js.
export default {
  id: "frost_seal",
  type: "seal",
  goesOn: "weapon",
  imbue: "frost",
  name: "Frost Seal",
  description: "Put it on your class weapon. Look up and right-click to use it: your hits slow mobs down (Chilled), and every 4th one freezes everything around it.",
  icon: { glyph: ["...#....", ".#.#.#..", "..###...", "###+###.", "..###...", ".#.#.#..", "...#....", "........"], colors: ["#1c7ed6", "#d0ebff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:packed_ice"],
  details: ["The same mob can be frozen again after 4 seconds."],
  /** On top of the hit itself, in health points (2 = 1 heart), at level 1. */
  hit: { damage: 4, slow: [60, 1] },
  burst: {
    name: "Deep freeze", damage: 6, radius: 3.5,
    look(ctx, { at, mid, r }) {
      ctx.shard(mid, "frost", { count: 26, speed: 6, size: 0.18, life: 0.8 });
      ctx.wave(ctx.v.up(at, 0.2), "frost", { radius: 0.4, count: 36, speed: r / 0.4, size: 0.2, life: 0.4 });
      ctx.sound("random.glass", at, { volume: 1, pitch: 0.7 });
    },
    /** Frozen for 2 seconds, once every 4 at most: it has to get a turn too. The three nearest get a spike of ice. */
    then(ctx, { mobs }) {
      const fresh = mobs.filter((e) => e.isValid && !ctx.recently("deep freeze", e, 80));
      for (const e of fresh) { ctx.remember("deep freeze", e); ctx.stun(e, 40); }
      for (const e of fresh.slice(0, 3)) ctx.spike(e.location, "ice");
    },
  },
};
