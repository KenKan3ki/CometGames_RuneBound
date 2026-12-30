// Runebound Mage: lightning that jumps on to three more mobs.
export default {
  id: "chain_lightning",
  type: "spell",
  kind: "active",
  cls: "mage",
  only: "wand",
  shapes: ["strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  element: "storm",
  name: "Chain Lightning",
  description: "Lightning strikes the mob you look at and jumps on to the mobs near it. If that mob is wet, it's Shocked: it stands stunned, and other wet mobs near it are shocked too.",
  level: 13,
  cost: 22,
  icon: { art16: true, glyph: [], colors: ["#ffd64f", "#7d50d0"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:copper_ingot", "minecraft:copper_ingot"],
  stats: [{ icon: "damage", value: "3 hearts", caption: "first mob" }, { icon: "damage", value: "3", caption: "more mobs" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    wand: {
      text: "The mob you look at, up to 16 blocks away, takes 3 hearts. Then the lightning jumps to 3 more mobs, each within 6 blocks of the last one, for 60% of that.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(16), 0.85);
        if (!e) { ctx.warn("§7Look at a mob to strike it"); return undefined; }
        const from = ctx.fromImpact ? v.up(ctx.center, 4) : v.add(v.up(ctx.player.location, 1.2), v.scale(ctx.flatDir, 0.5));
        ctx.sound("item.trident.thunder", from, { volume: 0.5, pitch: 1.5 });
        ctx.sound("ambient.weather.lightning.impact", e.location, { volume: 0.4, pitch: 1.6 });
        const strike = (a, b) => { ctx.zap(a, b); ctx.later(2, () => ctx.zap(a, b)); ctx.burst(b, "storm", { count: 14, speed: 4, size: 0.16, life: 0.35 }); };
        strike(from, v.up(e.location, 1));
        const at = { ...e.location }, seen = new Set([e.id]), jump = ctx.with({ chained: true });
        ctx.apply(e, { damage: 6 }, ctx.dir, "storm");
        let last = at;
        for (let k = 1; k <= 3; k++) {
          const next = ctx.mobsNear(last, 6).filter((o) => !seen.has(o.id)).sort((a, b) => v.dist(a.location, last) - v.dist(b.location, last))[0];
          if (!next) break;
          seen.add(next.id);
          const a = v.up(last, 1), to = { ...next.location };
          ctx.later(k * 3, () => { strike(a, v.up(to, 1)); if (next.isValid) jump.apply(next, { damage: 3.6 }, v.sub(to, a), "storm"); });
          last = to;
        }
        return ctx.hitEntity(e);
      },
    },
  },
};
