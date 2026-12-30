// Runebound Ranger: an arrow in the leg.
export default {
  id: "crippling_arrow",
  type: "spell",
  cls: "ranger",
  only: "bow",
  shapes: ["strike"], does: ["hits"],   // which runes work on it (engine/runes.js)
  name: "Crippling Arrow",
  description: "Your arrow goes for the leg, and the mob can only limp after you. Best on Arrow hits, where every arrow does it.",
  level: 3,
  cost: 10,
  icon: { art16: true, glyph: [], colors: ["#94612f", "#8b9199"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:arrow", "minecraft:slime_ball"],
  stats: [{ icon: "time", value: "4 sec", caption: "slowed" }],
  tools: {
    bow: {
      text: "The mob you hit gets Slowness II for 4 seconds. On Overdraw, an extra arrow brings it.",
      cast(ctx) {
        const { v } = ctx;
        return ctx.onArrow((e, dir) => {
          ctx.apply(e, { slow: [80, 1] }, dir, "steel");
          ctx.wave(v.up(e.location, 0.25), "steel", { radius: 0.5, count: 16, speed: 0.5, size: 0.15, life: 0.6 });
          ctx.debris(v.up(e.location, 0.4), "earth", { count: 6, speed: 2, size: 0.06 });
          ctx.sound("random.bowhit", e.location, { volume: 0.8, pitch: 0.7 });
          for (let t = 15; t < ctx.lasts(80); t += 15) ctx.later(t, () => { if (e.isValid) ctx.glow(v.up(e.location, 0.2), "steel", { size: 0.18, life: 0.4 }); });
        });
      },
    },
  },
};
