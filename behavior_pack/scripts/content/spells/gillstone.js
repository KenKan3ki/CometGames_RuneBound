// Runebound Guard scroll for every class: armor that breathes under water for you.
export default {
  id: "gillstone",
  type: "spell",
  kind: "guard",
  goes: "land", starts: "dive",   // the only trigger it goes on (engine/config.js scrollGoes), and what sets it off there (engine/charge.js)
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  element: "water",
  name: "Gillstone",
  description: "A stone with gills. Dive in, and it breathes for you.",
  level: 12,
  charge: 60,   // seconds of rest
  icon: { art16: true, glyph: [], colors: ["#2a8ac0", "#a8ffe8"] },   // art_scripts/scroll_redesign/pictures
  recipe: ["minecraft:paper", "minecraft:prismarine_shard", "minecraft:cod"],
  stats: [{ icon: "time", value: "30 sec", caption: "breathing" }],
  tools: {
    other: {
      text: "You breathe under water for 30 seconds when your head goes under.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location;
        for (const t of ctx.targets(ctx.player)) ctx.effect(t, "water_breathing", 600, 0);
        ctx.rise(v.up(me, 1.2), "water", { count: 18, radius: 0.5, size: 0.14, life: 1 });
        ctx.sound("bubble.pop", me, { volume: 1, pitch: 0.8 });
        ctx.sound("random.splash", me, { volume: 0.4, pitch: 1.3 });
        return { point: v.up(me, 1) };
      },
    },
  },
};
