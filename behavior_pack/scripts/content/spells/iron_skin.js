// Runebound Vanguard: hard as iron, and about as fast.
export default {
  id: "iron_skin",
  type: "spell",
  kind: "hybrid",
  cls: "vanguard",
  only: "mace",
  shapes: ["aid"], does: ["lasts", "one"],   // which runes work on it (engine/runes.js)
  name: "Iron Skin",
  description: "Your skin turns as hard as iron. You can take a lot more, but you walk slower.",
  level: 11,
  cost: 20,
  charge: 4,
  icon: { art16: true, glyph: [], colors: ["#7c7f8a", "#d9dee3"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:leather", "minecraft:leather"],
  stats: [{ icon: "heal", value: "6 hearts", caption: "shield" }, { icon: "time", value: "10 sec", caption: "lasts" }],
  tools: {
    mace: {
      text: "You get 6 extra hearts (Absorption III) and Slowness I for 10 seconds.",
      cast(ctx) {
        const { v } = ctx;
        for (const t of ctx.targets(ctx.player)) {
          ctx.effect(t, "absorption", 200, 2);
          ctx.effect(t, "slowness", 200, 0);
          for (let k = 0; k < 7; k++) ctx.later(k * 2, () => { if (t.isValid) for (let a = 0; a < 6; a++) { const w = a * Math.PI / 3 + k * 0.5; ctx.glow(v.add(t.location, { x: Math.cos(w) * 0.55, y: 0.15 + k * 0.28, z: Math.sin(w) * 0.55 }), "steel", { size: 0.2, life: 0.5, shape: "chip" }); } });   // plates that close from the feet up
        }
        ctx.sound("armor.equip_iron", ctx.player.location, { volume: 1, pitch: 0.7 });
        ctx.sound("random.anvil_land", ctx.player.location, { volume: 0.4, pitch: 0.6 });
        return { point: v.up(ctx.player.location, 1) };
      },
    },
  },
};
