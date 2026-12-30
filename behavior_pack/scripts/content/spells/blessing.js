// Runebound Cleric: makes someone hit harder for a while.
export default {
  id: "blessing",
  type: "spell",
  kind: "active",
  cls: "cleric",
  only: "sceptre",
  shapes: ["aid"], does: ["lasts", "one"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Blessing",
  description: "Bless the party member you look at, or yourself if you aren't looking at one. Whoever is blessed hits harder.",
  level: 3,
  cost: 15,
  icon: { art16: true, glyph: [], colors: ["#e6a817", "#fffdf4"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:gold_nugget", "minecraft:gold_nugget"],
  stats: [{ icon: "time", value: "20 sec", caption: "strength" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    sceptre: {
      text: "Gives Strength I for 20 seconds to the party member you look at, up to 16 blocks away, or to you.",
      cast(ctx) {
        const { v } = ctx, seen = ctx.ray(16).entity, who = ctx.isAlly(seen) ? seen : ctx.player;
        if (who.id !== ctx.player.id) ctx.streak(ctx.origin, v.up(who.location, 1), "gold", { step: 0.35, size: 0.12 });
        for (const t of ctx.targets(who)) {
          ctx.effect(t, "strength", 400, 0);
          for (let k = 0; k < 4; k++) ctx.later(k * 3 + 1, () => { if (t.isValid) ctx.wave(v.up(t.location, 2.6 - k * 0.6), "gold", { radius: 0.35 + k * 0.15, count: 16, speed: 0.2, size: 0.14, life: 0.5 }); });   // a halo comes down on them
        }
        ctx.sound("beacon.power", who.location, { volume: 0.7, pitch: 1.8 });
        ctx.sound("random.orb", who.location, { volume: 0.6, pitch: 0.9 });
        return { point: v.up(who.location, 1) };
      },
    },
  },
};
