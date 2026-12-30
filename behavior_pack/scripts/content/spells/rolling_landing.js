// Runebound Ranger: you roll out of a fall and run on.
export default {
  id: "rolling_landing",
  type: "spell",
  cls: "ranger",
  only: "bow",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["heal", "lasts"], noRunes: ["overflow"],   // which runes work on it (engine/runes.js)
  name: "Rolling Landing",
  description: "Roll out of a fall and run on, faster than before. Made for armor, on Land. On a bow, it waits for your next fall.",
  level: 13,
  cost: 5,
  icon: { art16: true, glyph: [], colors: ["#55a036", "#94612f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:feather", "minecraft:leather"],
  stats: [{ icon: "heal", value: "all", caption: "of the fall" }, { icon: "time", value: "3 sec", caption: "speed" }, { icon: "time", value: "10 sec", caption: "it waits" }],
  tools: {
    bow: {
      text: "Heals back what the fall cost you and gives Speed II for 3 seconds. On a bow, you get the speed at once, and your next fall within 10 seconds is healed back.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location, dir = ctx.moving();
        ctx.softLanding();
        ctx.effect(ctx.player, "speed", 60, 1);
        for (let k = 0; k < 6; k++) ctx.later(k + 1, () => { const at = ctx.player.location, a = k; ctx.glow(v.add(at, { x: dir.x * Math.cos(a) * 0.5, y: 0.6 + Math.sin(a) * 0.5, z: dir.z * Math.cos(a) * 0.5 }), "nature", { size: 0.18, life: 0.35 }); });
        ctx.smoke(v.up(me, 0.1), "earth", { count: 8, speed: 1.4, size: 0.2, color: [0.6, 0.55, 0.45] });
        for (let t = 8; t < ctx.lasts(60); t += 6) ctx.later(t, () => ctx.glow(v.up(ctx.player.location, 0.2), "nature", { size: 0.14, life: 0.4 }));
        ctx.sound("dig.grass", me, { volume: 0.9, pitch: 1.1 });
        return { point: v.up(me, 1) };
      },
    },
  },
};
