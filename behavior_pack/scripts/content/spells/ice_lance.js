// Runebound Mage: a thin, fast spear of ice that hits slowed mobs twice as hard.
export default {
  id: "ice_lance",
  type: "spell",
  kind: "active",
  cls: "mage",
  only: "wand",
  shapes: ["shot"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  element: "frost",
  name: "Ice Lance",
  description: "Throw a spear of ice. It does double damage to a mob that is slowed, so follow up on Frost Nova.",
  level: 3,
  cost: 14,
  icon: { art16: true, glyph: [], colors: ["#3a76d0", "#a4d2f8"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:ice", "minecraft:flint"],
  stats: [{ icon: "damage", value: "3 hearts", caption: "damage" }, { icon: "damage", value: "6 hearts", caption: "if slowed" }, { icon: "reach", value: "24 blocks", caption: "reach" }],
  tools: {
    wand: {
      text: "Flies up to 24 blocks, faster than a bolt. Deals 3 hearts, or 6 hearts to a mob that has Slowness.",
      cast(ctx) {
        const { v } = ctx;
        return ctx.bolt({ element: "frost", style: "shards", speed: 2.3, size: 0.18, model: "ice_lance",
          hits: { damage: 6, knock: 0.2, vs: (e) => (ctx.slowed(e) ? 2 : 1) },
          onHit(hit) {
            ctx.shard(hit.point, "frost", { count: 10, speed: 4, size: 0.11 });
            if (hit.entity && ctx.slowed(hit.entity)) {   // the double hit: a bigger crack
              ctx.wave(v.up(hit.entity.location, 1), "frost", { radius: 0.3, count: 24, speed: 5, size: 0.17, life: 0.45 });
              ctx.sound("random.glass", hit.point, { volume: 1, pitch: 0.6 });
            }
          } });
      },
    },
  },
};
