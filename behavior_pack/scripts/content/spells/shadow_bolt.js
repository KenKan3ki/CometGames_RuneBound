// Runebound Necromancer: a bolt that keeps eating.
export default {
  id: "shadow_bolt",
  type: "spell",
  kind: "active",
  cls: "necromancer",
  only: "scythe",
  shapes: ["shot"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Shadow Bolt",
  description: "Throw a ball of darkness. The mob it hits withers for a while after it.",
  level: 10,
  cost: 2,
  icon: { art16: true, glyph: [], colors: ["#3f2270", "#7d50d0"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:coal", "minecraft:bone"],
  stats: [{ icon: "damage", value: "3 hearts", caption: "damage" }, { icon: "time", value: "3 sec", caption: "withering" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    scythe: {
      text: "Flies up to 16 blocks. Deals 3 hearts and gives Wither II for 3 seconds.",
      cast(ctx) {
        const { v } = ctx;
        return ctx.bolt({ element: "shadow", style: "smoke", speed: 1.3, size: 0.3, model: "void_orb", modelScale: 0.7, hits: { damage: 6, knock: 0.2, effects: [["wither", 60, 1]] },
          onHit(hit) {
            ctx.swirl(v.up(hit.point, -0.6), "shadow", { radius: 0.7, count: 18, speed: 2, size: 0.18, life: 0.7, gravity: 1.8 });
            ctx.smoke(hit.point, "shadow", { count: 8, speed: 1.2, size: 0.26, color: [0.16, 0.09, 0.22] });
          } });
      },
    },
  },
};
