// Runebound Rogue: a smoke bomb. Your next dagger hit, from the shadows, hurts much more (events/melee.js rogueHit).
export default {
  id: "vanish",
  type: "spell",
  kind: "hybrid",
  cls: "rogue",
  only: "dagger",
  shapes: ["aid"], does: ["lasts", "radius"],   // which runes work on it (engine/runes.js)
  name: "Vanish",
  description: "Drop a smoke bomb and turn invisible. Your next dagger hit deals extra damage.",
  level: 4,
  cost: 30,
  charge: 4,
  icon: { art16: true, glyph: [], colors: ["#3a2f4a", "#8d97a1"] },
  recipe: ["minecraft:paper", "minecraft:gunpowder", "minecraft:ink_sac"],
  stats: [{ icon: "time", value: "8 sec", caption: "lasts" }, { icon: "damage", value: "3 hearts", caption: "next hit" }, { icon: "time", value: "3 sec", caption: "blinds" }, { icon: "area", value: "6 blocks", caption: "area" }],
  tools: {
    dagger: {
      text: "You are invisible for 8 seconds, and mobs within 6 blocks are blinded for 3 seconds. Your next dagger hit in those 8 seconds deals 3 more hearts and makes you visible again.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location;
        ctx.smoke(v.up(me, 0.5), "shadow", { count: 24, speed: 2, size: 0.35, radius: 1.4, color: [0.32, 0.3, 0.36] });
        ctx.sound("random.fizz", me, { volume: 0.8, pitch: 0.7 });
        ctx.effect(ctx.player, "invisibility", 160, 0);
        ctx.state().vanishUntil = ctx.now + ctx.lasts(160);
        for (const e of ctx.mobsNear(me, ctx.area(6))) ctx.effect(e, "blindness", 60, 0);
        return { point: v.up(me, 1) };
      },
    },
  },
};
