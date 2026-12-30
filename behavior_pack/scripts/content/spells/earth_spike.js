// Runebound Mage: a spike of stone bursts up under a mob.
export default {
  id: "earth_spike",
  type: "spell",
  kind: "active",
  cls: "mage",
  only: "wand",
  shapes: ["strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  element: "earth",
  name: "Earth Spike",
  description: "A spike of stone bursts out of the ground under the mob you look at and throws it up. A Frozen mob shatters.",
  level: 16,
  cost: 16,
  icon: { art16: true, glyph: [], colors: ["#7c7f8a", "#94612f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:pointed_dripstone"],
  stats: [{ icon: "damage", value: "3.5 hearts", caption: "damage" }, { icon: "reach", value: "14 blocks", caption: "reach" }],
  tools: {
    wand: {
      text: "The mob you look at, up to 14 blocks away, takes 3.5 hearts and is thrown up. The spike sinks back after 2 seconds and changes no blocks.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(14), 0.85);
        if (!e) { ctx.warn("§7Look at a mob to strike it"); return undefined; }
        const at = { ...e.location };
        ctx.spike(at, "stone");
        ctx.debris(v.up(at, 0.2), "earth", { count: 18, speed: 5.5, size: 0.1 });
        ctx.wave(v.up(at, 0.1), "earth", { radius: 0.4, count: 20, speed: 3.5, size: 0.17, life: 0.4 });
        ctx.sound("random.explode", at, { volume: 0.4, pitch: 1.5 });
        ctx.shake(0.1, 0.15);
        ctx.apply(e, { damage: 7, up: 0.7, knock: 0.05 }, ctx.dir, "earth");
        return ctx.hitEntity(e);
      },
    },
  },
};
