// Runebound Necromancer: you and a risen trade places.
export default {
  id: "soul_swap",
  type: "spell",
  kind: "active",
  cls: "necromancer",
  only: "scythe",
  shapes: ["move"], does: ["reach"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Soul Swap",
  description: "Trade places with the risen you look at. Leave it in the middle of the crowd that was around you.",
  level: 18,
  cost: 2,
  noSplit: true,
  canCast: (ctx) => (ctx.risen().length ? undefined : "You have no risen"),
  icon: { art16: true, glyph: [], colors: ["#7d50d0", "#2aaab4"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:ender_pearl"],
  stats: [{ icon: "reach", value: "24 blocks", caption: "reach" }],
  tools: {
    scythe: {
      text: "Works on a risen up to 24 blocks away, even through walls. Look at one, or it takes the nearest. You both arrive at once.",
      cast(ctx) {
        const { v } = ctx, swap = ctx.tradePlaces(ctx.risen(), 24);
        if (!swap) { ctx.refund(); return undefined; }
        for (const at of [swap.from, swap.to]) { ctx.smoke(v.up(at, 0.8), "shadow", { count: 12, speed: 1.2, size: 0.26, radius: 0.5, color: [0.18, 0.1, 0.26] }); ctx.rise(at, "void", { count: 16, radius: 0.6, size: 0.15, life: 0.9, color: [0.5, 0.94, 0.93] }); ctx.sound("mob.endermen.portal", at, { volume: 0.6, pitch: 0.8 }); }
        ctx.streak(v.up(swap.from, 1), v.up(swap.to, 1), "void", { step: 0.4, size: 0.15 });
        ctx.sound("ambient.soulsand_valley.mood", swap.to, { volume: 0.5, pitch: 1.6 });
        return { point: v.up(swap.to, 1) };
      },
    },
  },
};
