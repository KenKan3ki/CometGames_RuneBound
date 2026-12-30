// Runebound Guard scroll for every class: armor that saves you from fire.
export default {
  id: "cinderproof",
  type: "spell",
  kind: "guard",
  goes: "hurt", starts: "fire",   // the only trigger it goes on (engine/config.js scrollGoes), and what sets it off there (engine/charge.js)
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  element: "fire",
  name: "Cinderproof",
  description: "The moment you catch fire, the flames stop hurting.",
  level: 10,
  charge: 30,   // seconds of rest
  icon: { art16: true, glyph: [], colors: ["#e0602a", "#5a5048"] },   // art_scripts/scroll_redesign/pictures
  recipe: ["minecraft:paper", "minecraft:magma_cream", "minecraft:brick"],
  stats: [{ icon: "time", value: "10 sec", caption: "fireproof" }],
  tools: {
    other: {
      text: "You get Fire Resistance for 10 seconds when you catch fire. It goes off for fire and lava, not for other hits.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location;
        for (const t of ctx.targets(ctx.player)) ctx.effect(t, "fire_resistance", 200, 0);
        ctx.smoke(v.up(me, 0.8), "fire", { count: 14, speed: 1, size: 0.24, radius: 0.5, color: [0.35, 0.3, 0.28] });
        ctx.wave(v.up(me, 0.4), "fire", { radius: 0.6, count: 18, speed: 1.2, size: 0.15, life: 0.5 });
        ctx.sound("random.fizz", me, { volume: 0.7, pitch: 0.8 });
        return { point: v.up(me, 1) };
      },
    },
  },
};
