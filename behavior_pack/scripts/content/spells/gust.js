// Runebound Mage: a cheap blast of wind that gets a mob off you.
export default {
  id: "gust",
  type: "spell",
  kind: "active",
  cls: "mage",
  only: "wand",
  shapes: ["strike"], does: ["hits", "reach"],   // which runes work on it (engine/runes.js)
  element: "wind",
  name: "Gust",
  description: "A blast of wind throws the mob in front of you far back and up. On a burning mob it sets off a Firestorm that burns the mobs around it.",
  level: 7,
  cost: 8,
  subText: "throws half as far",
  icon: { art16: true, glyph: [], colors: ["#8b9199", "#eef1f3"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:feather", "minecraft:feather"],
  stats: [{ icon: "reach", value: "8 blocks", caption: "reach" }],
  tools: {
    wand: {
      text: "The mob you look at, up to 8 blocks away, is thrown back and high up. The wind does no damage, but the fall can.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(8), 0.6);
        if (!e) { ctx.warn("§7No mob in front of you"); return undefined; }
        const from = ctx.fromImpact ? ctx.origin : v.up(ctx.player.location, 1), to = v.up(e.location, 0.8), dir = v.sub(to, from), far = v.len(dir);
        for (let k = 0; k <= 4; k++) ctx.later(k, () => ctx.wave(v.add(from, v.scale(dir, k / 4)), "wind", { radius: 0.3 + k * 0.12, count: 14, speed: 1.6, size: 0.14, life: 0.35 }));
        ctx.smoke(from, "wind", { count: 6, speed: 1.5, size: 0.2, color: [0.92, 0.95, 1] });
        ctx.sound("item.trident.riptide_2", from, { volume: 0.7, pitch: 1.3 });
        ctx.apply(e, { knock: 1.9, up: 0.75 }, far > 0.3 ? dir : ctx.dir, "wind");
        ctx.swirl(e.location, "wind", { radius: 0.8, count: 18, speed: 2.5, size: 0.16, life: 0.6, gravity: 3 });
        return ctx.hitEntity(e);
      },
    },
  },
};
