// Runebound Barbarian: your head against theirs. It stuns the mob and hurts you a little.
export default {
  id: "headbutt",
  type: "spell",
  kind: "active",
  cls: "barbarian",
  only: "axe",
  shapes: ["strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  name: "Headbutt",
  description: "Slam your head into the mob in front of you. It stands dazed for a moment, but it costs you a bit of health.",
  level: 3,
  cost: 10,
  icon: { art16: true, glyph: [], colors: ["#ffd64f", "#d4372f"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:leather", "minecraft:leather"],
  stats: [{ icon: "damage", value: "1.5 hearts", caption: "damage" }, { icon: "time", value: "1.5 sec", caption: "stunned" }, { icon: "heal", value: "0.5 heart", caption: "cost" }],
  tools: {
    axe: {
      text: "The mob in front of you, up to 3 blocks away, takes 1.5 hearts and is stunned for 1.5 seconds: it can't move, hit or shoot. It costs you half a heart, but never your last one.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(3), 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const at = v.up(e.location, 1.4);
        ctx.payHealth(1);
        ctx.push(ctx.player, v.scale(ctx.flatDir, 0.35), 0.05);
        ctx.sound("random.anvil_land", at, { volume: 0.35, pitch: 0.6 });
        ctx.sound("game.player.attack.strong", at, { volume: 1, pitch: 0.6 });
        ctx.burst(at, "gold", { count: 14, speed: 3.5, size: 0.15, life: 0.45 });
        ctx.shake(0.22, 0.2);
        ctx.apply(e, { damage: 3, knock: 0.3 }, ctx.flatDir, "steel");
        ctx.stun(e, 30);
        return ctx.hitEntity(e);
      },
    },
  },
};
