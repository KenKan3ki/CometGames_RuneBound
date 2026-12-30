// Runebound Cleric: a lance of light through everything in its way.
export default {
  id: "radiant_beam",
  type: "spell",
  kind: "active",
  cls: "cleric",
  only: "sceptre",
  shapes: ["shot"], does: ["damage", "hits", "reach"], noRunes: ["pierce"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Radiant Beam",
  description: "A lance of light goes straight through every mob in front of you. Undead take double.",
  level: 5,
  cost: 20,
  icon: { art16: true, glyph: [], colors: ["#ffd64f", "#fffdf4"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:glowstone_dust", "minecraft:gold_nugget"],
  stats: [{ icon: "damage", value: "3 hearts", caption: "damage" }, { icon: "damage", value: "6 hearts", caption: "to undead" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    sceptre: {
      text: "Reaches 16 blocks at once and stops at walls. Every mob on the way takes 3 hearts, undead 6 hearts.",
      cast(ctx) {
        const { v } = ctx;
        const hit = ctx.line({ reach: 16, radius: 1.2, element: "holy", hits: { damage: 6, knock: 0.1 }, draw(a, b) {
          const beam = (size, life) => ctx.streak(a, b, "gold", { step: 0.3, size, life, which: "core" });
          beam(0.34, 0.2); ctx.later(2, () => beam(0.24, 0.25)); ctx.later(5, () => beam(0.13, 0.35));
          const d = v.sub(b, a), n = Math.floor(v.len(d) / 3);
          for (let k = 1; k <= n; k++) ctx.wave(v.add(a, v.scale(d, k / (n + 1))), "holy", { radius: 0.25, count: 8, speed: 1.2, size: 0.12, life: 0.4 });
          ctx.burst(b, "holy", { count: 14, speed: 3, size: 0.16 });
        } });
        ctx.sound("beacon.activate", ctx.origin, { volume: 0.8, pitch: 2 });
        ctx.sound("random.levelup", ctx.origin, { volume: 0.3, pitch: 1.8 });
        return ctx.hitEntity(hit[0]) ?? { point: ctx.forward(3) };
      },
    },
  },
};
