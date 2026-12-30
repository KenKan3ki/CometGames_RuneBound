// Runebound Ranger: a fan of arrows.
export default {
  id: "volley",
  type: "spell",
  kind: "active",
  cls: "ranger",
  only: "bow",
  shapes: ["shot"], does: ["damage", "hits"],   // which runes work on it (engine/runes.js)
  name: "Volley",
  description: "Shoot five arrows at once in a fan in front of you.",
  level: 2,
  cost: 20,
  icon: { art16: true, glyph: [], colors: ["#8a6b45", "#f1f4f6"] },
  recipe: ["minecraft:paper", "minecraft:arrow", "minecraft:string"],
  stats: [{ icon: "damage", value: "5", caption: "arrows" }],
  tools: {
    bow: {
      text: "Five arrows fly out in a fan 40° wide. Each one hits like a normal arrow, so a mob close to you can be hit by more than one.",
      cast(ctx) {
        const { v } = ctx, l = ctx.landLater(), flat = ctx.flatDir;
        ctx.sound("random.bow", ctx.center, { volume: 1, pitch: 1.2 });
        let left = 5;
        for (let k = -2; k <= 2; k++) {
          const a = (k * 10 * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
          const dir = v.norm({ x: flat.x * c - flat.z * s, y: ctx.dir.y, z: flat.x * s + flat.z * c });
          ctx.shootArrow({ dir, speed: 2.6, full: 5,   // full: a second one in the same mob still hurts (arrows.js)
            onMob(e) { l.land(ctx.hitEntity(e)); if (--left === 0) l.done(); },
            onBlock() { if (--left === 0) l.done(); } });
        }
        ctx.later(60, () => l.done());
        return l.promise;
      },
    },
  },
};
