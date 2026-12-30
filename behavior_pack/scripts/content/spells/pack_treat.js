// Runebound Summoner: a hit that feeds your minions.
export default {
  id: "pack_treat",
  type: "spell",
  kind: "strike",
  cls: "summoner",
  only: "staff",
  shapes: ["summon"], does: ["heal"],   // which runes work on it (engine/runes.js)
  element: "nature",
  name: "Pack Treat",
  description: "Every good hit earns your summons a treat.",
  level: 17,
  charge: 5,
  canCast: (ctx) => (ctx.minions().length ? undefined : "You have no minions"),
  icon: { art16: true, glyph: [], colors: ["#d08a3a", "#ffe0b0"] },   // art_scripts/scroll_redesign/pictures
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:cookie"],
  stats: [{ icon: "heal", value: "2 hearts", caption: "each minion" }],
  tools: {
    staff: {
      text: "Each of your minions heals 2 hearts.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location;
        for (const m of ctx.minions()) {
          ctx.heal(m.entity, 4);
          ctx.rise(m.entity.location, "nature", { count: 10, radius: 0.5, size: 0.12, life: 0.8 });
        }
        ctx.sound("random.eat", me, { volume: 0.6, pitch: 1.3 });
        return { point: v.up(me, 1) };
      },
    },
  },
};
