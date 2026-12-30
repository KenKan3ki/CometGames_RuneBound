// Runebound Summoner: heals all your minions.
export default {
  id: "mend_pack",
  type: "spell",
  kind: "hybrid",
  cls: "summoner",
  only: "staff",
  shapes: ["aid"], does: ["heal"], noRunes: ["steady"],   // which runes work on it (engine/runes.js)
  element: "nature",
  name: "Mend the Pack",
  description: "A wave of spirit light heals every minion you have, wherever it is.",
  level: 16,
  cost: 20,
  charge: 4,
  canCast: (ctx) => (!ctx.minions().length ? "You have no minions" : ctx.pressed || ctx.hurtMinion() ? undefined : "~none is hurt"),
  icon: { art16: true, glyph: [], colors: ["#2aaab4", "#55a036"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:slime_ball", "minecraft:sweet_berries"],
  stats: [{ icon: "heal", value: "5 hearts", caption: "each minion" }],
  tools: {
    staff: {
      text: "Each of your minions heals 5 hearts.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location;
        ctx.wave(v.up(me, 0.3), "nature", { radius: 0.5, count: 36, speed: 7, size: 0.17, life: 0.6 });
        for (const m of ctx.minions()) {
          ctx.heal(m.entity, 10);
          ctx.swirl(m.entity.location, "nature", { radius: 0.7, count: 16, speed: 1.8, size: 0.15, life: 0.8, gravity: 2.4 });
          ctx.rise(m.entity.location, "holy", { count: 8, radius: 0.5, size: 0.12, life: 1 });
        }
        ctx.sound("mob.allay.item_given", me, { volume: 1, pitch: 0.9 });
        ctx.sound("random.orb", me, { volume: 0.6, pitch: 1.1 });
        return { point: v.up(me, 1) };
      },
    },
  },
};
