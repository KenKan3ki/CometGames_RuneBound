// Runebound Mage: a dome of magic that takes hits for you.
export default {
  id: "arcane_shield",
  type: "spell",
  kind: "hybrid",
  cls: "mage",
  only: "wand",
  shapes: ["aid"], does: ["lasts", "one"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Arcane Shield",
  description: "A dome of violet light closes around you and takes the next hits in your place.",
  level: 15,
  cost: 20,
  charge: 4,
  icon: { art16: true, glyph: [], colors: ["#7d50d0", "#ccacff"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:amethyst_shard", "minecraft:amethyst_shard"],
  stats: [{ icon: "heal", value: "6 hearts", caption: "shield" }, { icon: "time", value: "10 sec", caption: "lasts" }],
  tools: {
    wand: {
      text: "You get 6 extra hearts (Absorption III) for 10 seconds.",
      cast(ctx) {
        const { v } = ctx;
        for (const t of ctx.targets(ctx.player)) {
          ctx.effect(t, "absorption", 200, 2);
          for (let k = 0; k < 5; k++) ctx.later(k * 2 + 1, () => { if (t.isValid) { const h = k / 4, r = Math.cos(h * 1.3) * 1.15; ctx.wave(v.up(t.location, 0.2 + h * 2), "arcane", { radius: r, count: 22, speed: 0.05, size: 0.15, life: 0.7 }); } });   // the dome closes from the ground up
          ctx.later(14, () => { if (t.isValid) ctx.burst(v.up(t.location, 2.2), "arcane", { count: 14, speed: 2, size: 0.14 }); });
        }
        ctx.sound("beacon.activate", ctx.player.location, { volume: 0.6, pitch: 1.9 });
        ctx.sound("random.glass", ctx.player.location, { volume: 0.4, pitch: 0.7 });
        return { point: v.up(ctx.player.location, 1) };
      },
    },
  },
};
