// Runebound Guard scroll for every class: armor that makes you fast when you're hurt.
export default {
  id: "slipstream",
  type: "spell",
  kind: "guard",
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  element: "wind",
  name: "Slipstream",
  description: "The wind catches you when you are hurt and carries you off. Best on Get hurt.",
  level: 7,
  charge: 3,
  icon: { art16: true, glyph: [], colors: ["#a8d8e8", "#ffffff"] },   // art_scripts/scroll_redesign/pictures
  recipe: ["minecraft:paper", "minecraft:feather", "minecraft:sugar"],
  stats: [{ icon: "time", value: "3 sec", caption: "speed" }],
  tools: {
    other: {
      text: "You get Speed II for 3 seconds.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location;
        for (const t of ctx.targets(ctx.player)) ctx.effect(t, "speed", 60, 1);
        for (let k = 0; k < 6; k++) ctx.later(k * 2, () => ctx.wave(v.up(ctx.player.location, 0.3 + (k % 3) * 0.5), "wind", { radius: 0.5, count: 8, speed: 0.6, size: 0.14, life: 0.4 }));
        ctx.sound("item.trident.riptide_1", me, { volume: 0.5, pitch: 1.6 });
        return { point: v.up(me, 1) };
      },
    },
  },
};
