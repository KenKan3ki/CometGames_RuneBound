// Runebound Guard scroll for every class: armor that heals you at low health.
export default {
  id: "last_light",
  type: "spell",
  kind: "guard",
  goes: "low_hp",   // the only trigger it goes on (engine/config.js scrollGoes)
  shapes: ["aid"], does: ["heal"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Last Light",
  description: "When you are almost gone, one light stays on.",
  level: 14,
  charge: 4,
  icon: { art16: true, glyph: [], colors: ["#f0d060", "#fff8d0"] },   // art_scripts/scroll_redesign/pictures
  recipe: ["minecraft:paper", "minecraft:lantern", "minecraft:glow_berries"],
  stats: [{ icon: "heal", value: "4 hearts", caption: "healing" }],
  tools: {
    other: {
      text: "Heals you for 4 hearts when your health drops below 3 hearts.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location;
        for (const t of ctx.targets(ctx.player)) ctx.heal(t, 8);
        ctx.rise(me, "holy", { count: 24, radius: 0.7, size: 0.14, life: 1 });
        ctx.wave(v.up(me, 0.3), "holy", { radius: 0.4, count: 24, speed: 4, size: 0.16, life: 0.5 });
        ctx.sound("beacon.activate", me, { volume: 0.6, pitch: 1.5 });
        return { point: v.up(me, 1) };
      },
    },
  },
};
