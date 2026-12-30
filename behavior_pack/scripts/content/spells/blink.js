// Runebound Mage: short-range teleport.
export default {
  id: "blink",
  type: "spell",
  kind: "hybrid",
  cls: "mage",
  only: "wand",
  shapes: ["move"], does: ["reach"],   // which runes work on it (engine/runes.js)
  element: "void",
  name: "Blink",
  description: "Teleports you a short way forward.",
  level: 6,          // the class level that unlocks it (the scroll is given then; it can also be crafted)
  cost: 18,
  charge: 3,
  noSplit: true,
  icon: { glyph: ["........", ".#....#.", "..#..#..", "...++...", "...++...", "..#..#..", ".#....#.", "........"], colors: ["#0ca678", "#c3fae8"] },
  recipe: ["minecraft:paper", "minecraft:ender_pearl"],
  stats: [{ icon: "reach", value: "10 blocks", caption: "reach" }],
  tools: {
    wand: {
      text: "Teleports you up to 10 blocks in the direction you look. You stop before walls. On armor, it takes you away from the mob that hurt you, or from the nearest one.",
      cast(ctx) {
        const { v } = ctx, from = ctx.player.location, foe = ctx.pressed ? undefined : ctx.threat(16);   // on armor: away from what hurts you
        ctx.burst(v.up(from, 1), "void", { count: 16, speed: 2, size: 0.16 });
        const to = ctx.walk(10 * (ctx.mod.rangeMult ?? 1), foe ? v.flat(v.sub(from, foe.location)) : ctx.flatDir);
        if (!to) return undefined;
        ctx.burst(v.up(to, 1), "void", { count: 16, speed: 2, size: 0.16 });
        ctx.sound("mob.endermen.portal", to, { volume: 0.6, pitch: 1.4 });
        return undefined;
      },
    },
  },
};
