// Runebound Fighter: a cut at the legs.
export default {
  id: "low_sweep",
  type: "spell",
  kind: "active",
  cls: "fighter",
  only: "sword",
  shapes: ["area"], does: ["damage", "hits", "radius"],   // which runes work on it (engine/runes.js)
  name: "Low Sweep",
  description: "Swing low at the legs of every mob in front of you. They can hardly follow you after that.",
  level: 8,
  cost: 1,
  icon: { art16: true, glyph: [], colors: ["#8b9199", "#55a036"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:iron_nugget", "minecraft:iron_nugget", "minecraft:string"],
  stats: [{ icon: "damage", value: "1.5 hearts", caption: "damage" }, { icon: "time", value: "2 sec", caption: "slowed" }, { icon: "area", value: "3 blocks", caption: "area" }],
  tools: {
    sword: {
      text: "Mobs up to 3 blocks in front of you take about 1.5 hearts and get Slowness III for 2 seconds.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.area(3);
        ctx.with({ center: v.up(ctx.center, -0.8) }).slash("steel", "cleave", r * 1.3);
        for (let k = -3; k <= 3; k++) ctx.debris(v.up(v.add(me, v.scale(v.rotY(ctx.flatDir, k * 22), r * 0.7)), 0.1), "earth", { count: 3, speed: 2.2, size: 0.06 });
        ctx.sound("item.spear.attack_miss", me, { volume: 1, pitch: 0.7 });
        let first;
        for (const e of ctx.mobsNear(me, r)) {
          const d = v.sub(e.location, me), n = Math.hypot(d.x, d.z);
          if (!ctx.fromImpact && n > 0.6 && v.dot(v.flat(d), ctx.flatDir) < 0.1) continue;
          ctx.apply(e, { damage: 2.4, slow: [40, 2] }, d, "steel");
          first ??= e;
        }
        return ctx.hitEntity(first);
      },
    },
  },
};
