// Runebound Summoner: a burst of power for every minion near you. (Called Bolster: Empower is a rune.)
export default {
  id: "bolster",
  type: "spell",
  kind: "hybrid",
  cls: "summoner",
  only: "staff",
  shapes: ["aid"], does: ["heal", "lasts", "radius"], noRunes: ["overflow"],   // which runes work on it (engine/runes.js)
  element: "nature",
  name: "Bolster",
  description: "Makes every minion near you stronger for 10 seconds: it heals, hits harder, moves faster and takes less damage.",
  level: 6,
  cost: 25,
  charge: 4,
  icon: { art16: true, glyph: [], colors: ["#4fae3a", "#fff2a0"] },
  recipe: ["minecraft:paper", "minecraft:blaze_powder", "minecraft:sugar"],
  canCast(ctx) { return ctx.minions().length ? undefined : "You have no minions"; },
  stats: [{ icon: "heal", value: "3 hearts", caption: "healing" }, { icon: "time", value: "10 sec", caption: "lasts" }, { icon: "area", value: "24 blocks", caption: "area" }],
  tools: {
    staff: {
      text: "Minions within 24 blocks heal 3 hearts and get Strength II, Speed II and Resistance I for 10 seconds.",
      cast(ctx) {
        const { v, player } = ctx;
        let n = 0;
        for (const m of ctx.minions()) {
          const e = m.entity;
          if (v.dist(e.location, player.location) > ctx.area(24)) continue;
          n++;
          ctx.heal(e, 6);
          ctx.effect(e, "strength", 200, 1); ctx.effect(e, "speed", 200, 1); ctx.effect(e, "resistance", 200, 0);
          ctx.wave(v.up(e.location, 0.1), "nature", { radius: 0.4, count: 20, speed: 1.5, size: 0.14, life: 0.5 });
          ctx.rise(e.location, "fire", { count: 12, radius: 0.5, size: 0.12, life: 1 });
        }
        if (!n) { ctx.refund(); return undefined; }   // none of them is near
        ctx.sound("mob.blaze.shoot", player.location, { volume: 0.7, pitch: 1.4 });
        return { point: v.up(player.location, 1) };
      },
    },
  },
};
