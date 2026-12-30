// Runebound Barbarian: a shockwave that rolls forward through the ground and throws mobs up (stone spikes).
export default {
  id: "earthshaker",
  type: "spell",
  kind: "active",
  cls: "barbarian",
  only: "axe",
  shapes: ["area"], does: ["damage", "hits", "radius", "reach"],   // which runes work on it (engine/runes.js)
  name: "Earthshaker",
  description: "Smash the ground to send a shockwave forward. It throws every mob it reaches into the air.",
  level: 8,
  cost: 40,
  icon: { art16: true, glyph: [], colors: ["#8a6b45", "#c9b48a"] },   // drawn in tools/art_icons.py
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:cobblestone"],
  stats: [{ icon: "damage", value: "3.5 hearts", caption: "damage" }, { icon: "reach", value: "9 blocks", caption: "reach" }, { icon: "area", value: "4 blocks", caption: "wide" }],
  tools: {
    axe: {
      text: "The shockwave travels 9 blocks forward and is about 4 blocks wide. Every mob it reaches takes 3.5 hearts and is thrown up.",
      cast(ctx) {
        const { v } = ctx, fwd = ctx.flatDir, me = ctx.fromImpact ? v.add(ctx.center, v.scale(fwd, -1.5)) : ctx.here, hit = new Set(), l = ctx.landLater();
        const len = 9 * (ctx.mod.rangeMult ?? 1);
        ctx.sound("random.explode", me, { volume: 0.7, pitch: 0.8 });
        ctx.shake(0.2, 0.35);
        const steps = Math.ceil(len / 1.5);
        for (let k = 1; k <= steps; k++) ctx.later(k * 2, () => {
          const at = v.add(me, v.scale(fwd, k * 1.5));
          ctx.spike(at, "stone");
          if (ctx.area(2) > 2.5) for (const s of [-1, 1]) ctx.spike(v.add(at, { x: fwd.z * s * 1.6, y: 0, z: -fwd.x * s * 1.6 }), "stone");   // Widen
          ctx.debris(v.up(at, 0.2), "earth", { count: 8, speed: 4, size: 0.08 });
          for (const e of ctx.mobsNear(at, ctx.area(2))) {
            if (hit.has(e.id)) continue;
            hit.add(e.id);
            ctx.apply(e, { damage: 7, up: 0.9, knock: 0.3 }, fwd, "earth");
            l.land(ctx.hitEntity(e));
          }
          if (k === steps) l.done();
        });
        return l.promise;
      },
    },
  },
};
