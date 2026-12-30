// Runebound Necromancer: the cold of an open grave.
export default {
  id: "grave_chill",
  type: "spell",
  kind: "hybrid",
  cls: "necromancer",
  only: "scythe",
  shapes: ["area"], does: ["damage", "hits", "radius"],   // which runes work on it (engine/runes.js)
  element: "frost",
  name: "Grave Chill",
  description: "Cold air rises out of the ground around you. It hurts the mobs close to you and slows them.",
  level: 3,
  cost: 1,
  charge: 3,
  icon: { art16: true, glyph: [], colors: ["#2aaab4", "#a2f2ea"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:snowball", "minecraft:bone"],
  stats: [{ icon: "damage", value: "1 heart", caption: "damage" }, { icon: "time", value: "3 sec", caption: "slowed" }, { icon: "area", value: "4 blocks", caption: "area" }],
  tools: {
    scythe: {
      text: "Every mob within 4 blocks takes 1 heart and gets Slowness II for 3 seconds.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.area(4), cold = [0.45, 0.85, 0.85];
        for (let k = 0; k < 3; k++) ctx.later(k * 3, () => ctx.smoke(v.up(me, 0.15), "void", { count: 14, speed: 2 + k, size: 0.34, radius: r * (0.35 + k * 0.25), life: 1.3, gravity: 0.3, color: cold }));
        ctx.wave(v.up(me, 0.2), "void", { radius: 0.6, count: 36, speed: r * 1.5, size: 0.17, life: 0.6 });
        ctx.rise(me, "void", { count: 16, radius: r * 0.7, size: 0.13, life: 1.1 });
        ctx.sound("ambient.soulsand_valley.mood", me, { volume: 0.6, pitch: 1.4 });
        ctx.sound("random.glass", me, { volume: 0.4, pitch: 0.6 });
        let first;
        for (const e of ctx.mobsNear(me, r)) { ctx.apply(e, { damage: 2, slow: [60, 1] }, v.sub(e.location, me), "frost"); first ??= e; }
        return ctx.hitEntity(first);
      },
    },
  },
};
