// Runebound Cleric: takes away what makes someone sick.
export default {
  id: "purify",
  type: "spell",
  kind: "hybrid",
  cls: "cleric",
  only: "sceptre",
  shapes: ["aid"], does: ["heal", "one"], noRunes: ["steady"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Purify",
  description: "Cleans the party member you look at, or yourself: poison, wither, weakness, slowness and other bad effects are gone, and so is the fire.",
  level: 7,
  cost: 12,
  charge: 3,
  icon: { art16: true, glyph: [], colors: ["#2aaab4", "#fffdf4"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:sugar", "minecraft:gold_nugget"],
  stats: [{ icon: "heal", value: "1 heart", caption: "healing" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    sceptre: {
      text: "Removes every bad effect, puts out fire and heals 1 heart. Works on the party member you look at, up to 16 blocks away, or on you. On armor it's always you.",
      cast(ctx) {
        const { v } = ctx, seen = ctx.ray(16).entity, who = ctx.pressed && ctx.isAlly(seen) ? seen : ctx.player;
        if (who.id !== ctx.player.id) ctx.streak(ctx.origin, v.up(who.location, 1), "water", { step: 0.35, size: 0.12 });
        let gone = 0;
        for (const t of ctx.targets(who)) {
          gone += ctx.cure(t);
          ctx.heal(t, 2);
          ctx.swirl(t.location, "water", { radius: 0.7, count: 18, speed: 1.8, size: 0.15, life: 0.8, gravity: 2.4 });
          ctx.later(6, () => { if (t.isValid) ctx.burst(v.up(t.location, 1.6), "holy", { count: 14, speed: 2.5, size: 0.14 }); });
        }
        if (gone) ctx.notify(`§b${gone} bad effect${gone > 1 ? "s" : ""} gone`, 40);
        ctx.sound("bucket.empty_water", who.location, { volume: 0.5, pitch: 1.6 });
        ctx.sound("random.orb", who.location, { volume: 0.7, pitch: 1.7 });
        return { point: v.up(who.location, 1) };
      },
    },
  },
};
