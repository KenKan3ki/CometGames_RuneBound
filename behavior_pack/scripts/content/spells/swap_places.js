// Runebound Summoner: you and a minion trade places.
export default {
  id: "swap_places",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["move"], does: ["reach"],   // which runes work on it (engine/runes.js)
  element: "nature",
  name: "Swap Places",
  description: "Trade places with the minion you look at. Get out of a crowd, or put a Stone Golem in the middle of it.",
  level: 11,
  cost: 15,
  noSplit: true,
  canCast: (ctx) => (ctx.minions().length ? undefined : "You have no minions"),
  icon: { art16: true, glyph: [], colors: ["#2aaab4", "#7d50d0"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:ender_pearl", "minecraft:slime_ball"],
  stats: [{ icon: "reach", value: "24 blocks", caption: "reach" }],
  tools: {
    staff: {
      text: "Works on a minion up to 24 blocks away, even through walls. You both arrive at once.",
      cast(ctx) {
        const { v, player } = ctx, me = { ...player.location };
        const seen = ctx.minions().map((m) => { const d = v.sub(v.up(m.entity.location, 0.7), player.getHeadLocation()), n = v.len(d); return { m, n, dot: v.dot(v.scale(d, 1 / (n || 1)), player.getViewDirection()) }; })
          .filter((x) => x.n <= ctx.reach(24) && x.dot > 0.8).sort((a, b) => b.dot - a.dot)[0];
        if (!seen) { ctx.warn("§eLook at one of your minions", 40); return undefined; }
        const e = seen.m.entity, there = { ...e.location };
        const puff = (at) => { ctx.smoke(v.up(at, 0.8), "void", { which: "trail", count: 10, speed: 1.4, size: 0.24, radius: 0.5 }); ctx.swirl(at, "nature", { radius: 0.7, count: 16, speed: 2, size: 0.15, life: 0.6, gravity: 2.5 }); };
        puff(me); puff(there);
        ctx.teleport(there);
        try { e.teleport(v.up(me, 0.1)); } catch { /* blocked */ }
        ctx.streak(v.up(me, 1), v.up(there, 1), "void", { step: 0.5, size: 0.13 });
        ctx.sound("mob.endermen.portal", me, { volume: 0.7, pitch: 1.4 });
        ctx.sound("mob.endermen.portal", there, { volume: 0.7, pitch: 1.2 });
        return { point: v.up(there, 1) };
      },
    },
  },
};
