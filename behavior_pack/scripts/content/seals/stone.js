// Runebound imbue seal: how hits, bursts, kills and the end work is in engine/imbue.js, what a seal file can say in engine/seal_hooks.js.
export default {
  id: "stone",
  type: "seal",
  goesOn: "weapon",
  imbue: "earth",
  carries: "stone",
  name: "Stone Seal",
  description: "Put it on your class weapon. Look up and right-click to use it: your hits land like a rock, and every 4th one shakes the ground and throws up what stands there.",
  icon: { glyph: [".######.", "########", "+#######", "+++#####", "++#+####", "+#++####", ".+#+###.", "...+#..."], colors: ["#6f6a72", "#fbf8f0"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:iron_block"],
  details: ["A hit on a Frozen mob shatters it."],
  /** On top of the hit itself, in health points (2 = 1 heart), at level 1. */
  hit: { damage: 5 },
  burst: {
    name: "Tremor", damage: 8, radius: 3.5, hits: { up: 0.45, slow: [40, 1] },
    look(ctx, { at, mobs, r }) {
      ctx.debris(ctx.v.up(at, 0.2), "earth", { count: 26, speed: 6, size: 0.13 });
      ctx.wave(ctx.v.up(at, 0.2), "earth", { radius: 0.4, count: 34, speed: r / 0.4, size: 0.2, life: 0.4 });
      for (const e of mobs.slice(0, 3)) ctx.spike(e.location, "stone");
      ctx.sound("mace.heavy_smash_ground", at, { volume: 0.8, pitch: 0.9 });
    },
  },
};
