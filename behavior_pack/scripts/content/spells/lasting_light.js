// Runebound Cleric: a light that keeps healing.
export default {
  id: "lasting_light",
  type: "spell",
  kind: "hybrid",
  cls: "cleric",
  only: "sceptre",
  shapes: ["aid"], does: ["lasts", "one"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Lasting Light",
  description: "Put a small light on the party member you look at, or on yourself. It keeps healing for a while.",
  level: 13,
  cost: 18,
  charge: 3,
  icon: { art16: true, glyph: [], colors: ["#ffd64f", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:gold_nugget", "minecraft:glowstone_dust", "minecraft:glowstone_dust"],
  stats: [{ icon: "heal", value: "3 hearts", caption: "in all" }, { icon: "time", value: "8 sec", caption: "lasts" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    sceptre: {
      text: "Gives Regeneration II for 8 seconds, about 3 hearts in all, to the party member you look at, up to 16 blocks away, or to you. On armor it's always you.",
      cast(ctx) {
        const { v } = ctx, seen = ctx.ray(16).entity, who = ctx.pressed && ctx.isAlly(seen) ? seen : ctx.player;
        if (who.id !== ctx.player.id) ctx.streak(ctx.origin, v.up(who.location, 1), "gold", { step: 0.35, size: 0.12 });
        for (const t of ctx.targets(who)) {
          ctx.effect(t, "regeneration", 160, 1);
          ctx.orbit(t, "gold", ctx.lasts(160), { n: 1, radius: 0.8, size: 0.24 });   // the light, going round them
          ctx.rise(t.location, "holy", { count: 12, radius: 0.5, size: 0.13, life: 0.9 });
        }
        ctx.sound("note.chime", who.location, { volume: 0.9, pitch: 1.1 });
        ctx.sound("random.orb", who.location, { volume: 0.5, pitch: 1.2 });
        return { point: v.up(who.location, 1) };
      },
    },
  },
};
