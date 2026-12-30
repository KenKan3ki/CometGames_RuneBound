// Runebound Cleric: the plain heal. Heals the player you look at, or you.
export default {
  id: "mend",
  type: "spell",
  kind: "hybrid",
  cls: "cleric",
  only: "sceptre",
  shapes: ["aid"], does: ["heal", "lasts", "one"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Mend",
  description: "Heal the party member you look at, or yourself if you aren't looking at one.",
  level: 2,
  cost: 15,
  charge: 3,
  icon: { art16: true, glyph: [], colors: ["#c8302a", "#fff0a0"] },
  recipe: ["minecraft:paper", "minecraft:gold_nugget", "minecraft:apple"],
  stats: [{ icon: "heal", value: "4 hearts", caption: "healing" }, { icon: "time", value: "4 sec", caption: "regen" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    sceptre: {
      text: "Heals 4 hearts and gives Regeneration I for 4 seconds to the party member you look at (up to 16 blocks away), or to you. On armor it's always you.",
      cast(ctx) {
        const { v } = ctx;
        const aim = ctx.ray(16);
        const who = ctx.pressed && ctx.isAlly(aim.entity) ? aim.entity : ctx.player;
        if (who.id !== ctx.player.id) ctx.streak(ctx.origin, v.up(who.location, 1), "holy", { step: 0.3, size: 0.1 });
        for (const t of ctx.targets(who)) { ctx.heal(t, 8); ctx.effect(t, "regeneration", 80, 0); }
        ctx.sound("random.orb", who.location, { volume: 0.7, pitch: 1.4 });
        ctx.rise(v.up(who.location, 0.2), "holy", { count: 18, radius: 0.7, size: 0.12, life: 0.9 });
        return { point: v.up(who.location, 1) };
      },
    },
  },
};
