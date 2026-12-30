// Runebound Ranger: jump back as your arrow flies.
export default {
  id: "disengage",
  type: "spell",
  kind: "hybrid",
  cls: "ranger",
  only: "bow",
  shapes: ["move"], does: ["reach"],   // which runes work on it (engine/runes.js)
  name: "Disengage",
  description: "Leap backward, away from where you look, and get some room between you and a mob. Best on Crouch + overdraw.",
  level: 8,
  cost: 15,
  charge: 3,
  noSplit: true,
  icon: { art16: true, glyph: [], colors: ["#55a036", "#b4e470"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:feather", "minecraft:string"],
  stats: [{ icon: "reach", value: "6 blocks", caption: "back" }],
  tools: {
    bow: {
      text: "You leap about 6 blocks back.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location, back = v.scale(ctx.flatDir, -1);
        ctx.push(ctx.player, v.scale(back, 1.75 * (ctx.mod.rangeMult ?? 1)), 0.48);
        ctx.wave(v.up(me, 0.1), "wind", { radius: 0.4, count: 22, speed: 3.5, size: 0.15, life: 0.4 });
        ctx.smoke(v.up(me, 0.2), "wind", { count: 8, speed: 1.4, size: 0.22 });
        ctx.sound("mob.goat.ram_impact", me, { volume: 0.4, pitch: 1.6 });
        ctx.sound("item.trident.riptide_1", me, { volume: 0.4, pitch: 1.7 });
        for (let k = 1; k <= 8; k++) ctx.later(k, () => ctx.glow(v.up(ctx.player.location, 0.3), "nature", { size: 0.15, life: 0.4 }));
        return { point: v.up(me, 1) };
      },
    },
  },
};
