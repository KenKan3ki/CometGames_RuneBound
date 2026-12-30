// Runebound Vanguard: a heal that's stronger the more you've been through (paid with the Resolve hits gave you).
export default {
  id: "second_wind",
  type: "spell",
  kind: "hybrid",
  cls: "vanguard",
  only: "mace",
  shapes: ["aid"], does: ["heal", "lasts", "one"],   // which runes work on it (engine/runes.js)
  name: "Second Wind",
  description: "Catch your breath: heal right away, then keep healing for a few seconds.",
  level: 6,
  cost: 30,
  charge: 4,
  icon: { art16: true, glyph: [], colors: ["#c8302a", "#f0c040"] },
  recipe: ["minecraft:paper", "minecraft:glistering_melon_slice"],
  stats: [{ icon: "heal", value: "4 hearts", caption: "healing" }, { icon: "time", value: "5 sec", caption: "regen" }],
  tools: {
    mace: {
      text: "Heals you 4 hearts at once, then gives you Regeneration II for 5 seconds (about 2 more hearts).",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location;
        for (const t of ctx.targets(ctx.player)) { ctx.heal(t, 8); ctx.effect(t, "regeneration", 100, 1); }
        ctx.sound("random.levelup", me, { volume: 0.5, pitch: 1.6 });
        ctx.rise(v.up(me, 0.2), "holy", { count: 16, radius: 0.8, size: 0.12, life: 0.9 });
        ctx.later(4, () => ctx.rise(v.up(ctx.player.location, 0.2), "nature", { count: 10, radius: 0.6, size: 0.1, life: 0.8 }));
        return { point: v.up(me, 1) };
      },
    },
  },
};
