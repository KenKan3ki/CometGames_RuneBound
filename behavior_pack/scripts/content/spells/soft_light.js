// Runebound Cleric: light that catches you when you fall.
export default {
  id: "soft_light",
  type: "spell",
  cls: "cleric",
  only: "sceptre",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["heal", "radius"], noRunes: ["overflow"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Soft Light",
  description: "Light catches you when you fall, and your party near you too. Made for armor, on Land. On a weapon, it waits for the next fall.",
  level: 11,
  cost: 8,
  icon: { art16: true, glyph: [], colors: ["#ffd64f", "#fffdf4"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:feather", "minecraft:gold_nugget"],
  stats: [{ icon: "heal", value: "all", caption: "of the fall" }, { icon: "area", value: "6 blocks", caption: "area" }, { icon: "time", value: "10 sec", caption: "it waits" }],
  tools: {
    sceptre: {
      text: "Heals back what the fall cost you and your party within 6 blocks. On a weapon, the next fall within 10 seconds is healed back, for each of you.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location, r = ctx.area(6);
        let now = false;
        for (const p of ctx.playersNear(me, r)) {
          now = ctx.softLanding(200, p) || now;
          for (let k = 0; k < 3; k++) ctx.later(k * 3 + 1, () => { if (p.isValid) ctx.wave(v.up(p.location, 0.15 + k * 0.1), "holy", { radius: 0.5 + k * 0.3, count: 20, speed: 0.6, size: 0.15, life: 0.7 }); });
          ctx.rise(p.location, "gold", { count: 12, radius: 0.7, size: 0.13, life: 1 });
        }
        ctx.sound("random.orb", me, { volume: 0.5, pitch: 0.7 });
        ctx.sound("note.chime", me, { volume: 0.7, pitch: 1.4 });
        if (!now) ctx.notify("§eLight will catch your next fall", 40);
        return { point: v.up(me, 1) };
      },
    },
  },
};
