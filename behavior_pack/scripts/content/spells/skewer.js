// Runebound Fighter: one long thrust through everything.
export default {
  id: "skewer",
  type: "spell",
  kind: "active",
  cls: "fighter",
  only: "sword",
  shapes: ["strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  name: "Skewer",
  description: "One long thrust that goes through every mob standing in a line in front of you.",
  level: 10,
  cost: 2,
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#8b9199"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:iron_nugget"],
  stats: [{ icon: "damage", value: "3.5 hearts", caption: "damage" }, { icon: "reach", value: "6 blocks", caption: "reach" }],
  tools: {
    sword: {
      text: "Every mob in a straight line of 6 blocks takes about 3.5 hearts.",
      cast(ctx) {
        const { v } = ctx, reach = ctx.reach(6);
        ctx.push(ctx.player, v.scale(ctx.flatDir, 0.5), 0.02);
        ctx.slash("steel", "thrust", reach);
        ctx.sound("item.trident.throw", ctx.origin, { volume: 0.9, pitch: 1.1 });
        ctx.sound("game.player.attack.strong", ctx.origin, { volume: 0.8, pitch: 1.1 });
        const hit = ctx.line({ reach: 6, radius: 1.1, solid: true, element: "steel", hits: { damage: 5.6, knock: 0.15 } });
        for (const e of hit) ctx.burst(v.up(e.location, 1), "steel", { count: 10, speed: 3, size: 0.13 });
        return ctx.hitEntity(hit[0]);
      },
    },
  },
};
