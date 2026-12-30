// Runebound Ranger: a shot that goes straight through every mob in a line.
export default {
  id: "piercing_shot",
  type: "spell",
  kind: "active",
  cls: "ranger",
  only: "bow",
  shapes: ["shot"], does: ["damage", "hits", "reach"], noRunes: ["pierce"],   // which runes work on it (engine/runes.js)
  name: "Piercing Shot",
  description: "Shoot a heavy bolt that goes through every mob in a straight line.",
  level: 6,
  cost: 30,
  icon: { art16: true, glyph: [], colors: ["#8a6b45", "#c2ccd6"] },
  recipe: ["minecraft:paper", "minecraft:arrow", "minecraft:iron_ingot"],
  stats: [{ icon: "damage", value: "3.5 hearts", caption: "damage" }, { icon: "reach", value: "40 blocks", caption: "reach" }],
  tools: {
    bow: {
      text: "Flies up to 40 blocks in a straight line, through every mob on the way. Each mob takes 3.5 hearts.",
      cast(ctx) {
        ctx.sound("item.trident.riptide_1", ctx.center, { volume: 0.7, pitch: 1.5 });
        ctx.sound("random.bow", ctx.center, { volume: 1, pitch: 0.5 });
        return ctx.bolt({ element: "steel", speed: 3, range: 40, pierce: 99, size: 0.14, radius: 0.8, hits: { damage: 7, knock: 0.3 } });
      },
    },
  },
};
