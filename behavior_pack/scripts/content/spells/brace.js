// Runebound Vanguard: a hit makes you harder to hurt.
export default {
  id: "brace",
  type: "spell",
  cls: "vanguard",
  only: "mace",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  name: "Brace",
  description: "Dig your heels in: you take less damage for a moment. Made for armor, on Get hurt, so the first hit softens the next ones.",
  level: 5,
  cost: 10,
  icon: { art16: true, glyph: [], colors: ["#7c7f8a", "#3a76d0"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:iron_nugget", "minecraft:iron_nugget"],
  stats: [{ icon: "time", value: "3 sec", caption: "resistance" }],
  tools: {
    mace: {
      text: "You get Resistance I (20% less damage) for 3 seconds.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location;
        ctx.effect(ctx.player, "resistance", 60, 0);
        for (let k = 0; k < 2; k++) ctx.later(k * 3, () => ctx.wave(v.up(ctx.player.location, 1.5 - k * 0.7), "steel", { radius: 0.75, count: 18, speed: 0.2, size: 0.15, life: 0.45 }));
        ctx.debris(v.up(me, 0.05), "earth", { count: 6, speed: 2, size: 0.07 });
        ctx.sound("item.shield.block", me, { volume: 0.7, pitch: 1.1 });
        return { point: v.up(me, 1) };
      },
    },
  },
};
