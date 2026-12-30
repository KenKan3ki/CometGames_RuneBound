// Runebound Cleric: heals everyone around you.
export default {
  id: "prayer",
  type: "spell",
  kind: "hybrid",
  cls: "cleric",
  only: "sceptre",
  shapes: ["aid"], does: ["heal", "radius"], noRunes: ["steady"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Prayer",
  description: "Say a prayer, and you and your party around you are healed at once. Good on Hold right-click.",
  level: 10,
  cost: 25,
  charge: 4,
  icon: { art16: true, glyph: [], colors: ["#ffd64f", "#d4372f"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:gold_ingot"],
  stats: [{ icon: "heal", value: "3 hearts", caption: "healing" }, { icon: "area", value: "8 blocks", caption: "area" }],
  tools: {
    sceptre: {
      text: "You and your party within 8 blocks heal 3 hearts.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.area(8);
        for (let k = 0; k < 3; k++) ctx.later(k * 4 + 1, () => ctx.wave(v.up(me, 0.2), "holy", { radius: 0.6, count: 46, speed: r * 1.3, size: 0.18, life: 0.7 }));
        for (const p of ctx.playersNear(me, r)) {
          ctx.heal(p, 6);
          ctx.rise(p.location, "gold", { count: 20, radius: 0.7, size: 0.14, life: 1.1 });
        }
        ctx.sound("beacon.activate", me, { volume: 0.8, pitch: 1.2 });
        ctx.sound("note.chime", me, { volume: 1, pitch: 0.9 });
        return { point: v.up(me, 1) };
      },
    },
  },
};
