// Runebound Fighter: open a fight with the handle of your sword.
export default {
  id: "pommel_strike",
  type: "spell",
  cls: "fighter",
  only: "sword",
  shapes: ["strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  name: "Pommel Strike",
  description: "Hit a mob with the handle of your sword and it stands dazed. It only surprises each mob once in a while. Best on Hit a mob, where your first hit does it.",
  level: 5,
  cost: 1,
  canCast: (ctx) => (ctx.recently("pommel", ctx.foe(ctx.reach(3), 0.5), 160) ? (ctx.trigger === "hit_mob" ? "~it's no surprise any more" : "That mob saw it coming: wait a few seconds") : undefined),
  icon: { art16: true, glyph: [], colors: ["#ffd64f", "#94612f"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:gold_nugget", "minecraft:stick"],
  stats: [{ icon: "damage", value: "1 heart", caption: "damage" }, { icon: "time", value: "1 sec", caption: "stunned" }, { icon: "time", value: "8 sec", caption: "per mob" }, { icon: "reach", value: "3 blocks", caption: "reach" }],
  tools: {
    sword: {
      text: "The mob takes about 1 heart and is stunned for 1 second. The same mob can't be stunned like this again for 8 seconds. Reaches 3 blocks.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(3), 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        ctx.remember("pommel", e);
        const at = v.up(e.location, 1.3);
        ctx.apply(e, { damage: 1.6, knock: 0.15 }, ctx.flatDir, "steel");
        ctx.stun(e, 20);
        ctx.burst(at, "gold", { count: 12, speed: 3, size: 0.16, life: 0.4 });
        ctx.wave(at, "steel", { radius: 0.2, count: 14, speed: 2.5, size: 0.13, life: 0.3 });
        ctx.sound("random.anvil_land", at, { volume: 0.4, pitch: 1.1 });
        return ctx.hitEntity(e);
      },
    },
  },
};
