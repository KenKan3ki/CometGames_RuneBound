// Runebound Rogue: knives in every direction (the approved dart model).
export default {
  id: "fan_of_knives",
  type: "spell",
  kind: "active",
  cls: "rogue",
  only: "dagger",
  shapes: ["shot"], does: ["damage", "hits", "reach"], noRunes: ["split", "twin"],   // which runes work on it (engine/runes.js)
  name: "Fan of Knives",
  description: "Throw a ring of knives in every direction. Each mob hit gives a combo point, up to 3.",
  level: 8,
  cost: 35,
  icon: { art16: true, glyph: [], colors: ["#8d97a1", "#f1f4f6"] },
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:flint", "minecraft:feather"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "damage" }, { icon: "reach", value: "8 blocks", caption: "reach" }],
  tools: {
    dagger: {
      text: "Throws 12 knives all around you, each flying up to 8 blocks. Every mob hit takes 2 hearts and gives 1 combo point (3 at most).",
      cast(ctx) {
        const { v } = ctx, from = v.up(ctx.here, 1.1), hit = [], l = ctx.landLater();
        ctx.sound("item.trident.throw", from, { volume: 0.8, pitch: 1.6 });
        let gained = 0, left = 12;
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * Math.PI * 2, flat = { x: Math.cos(a), y: 0, z: Math.sin(a) };
          // up or down a slope: a knife flies at the nearest mob in its slice of the circle
          const e = ctx.mobsNear(from, 8.5).filter((m) => v.dot(v.norm(v.flat(v.sub(m.location, from))), flat) > 0.96).sort((p, q) => v.dist(p.location, from) - v.dist(q.location, from))[0];
          const dir = e ? v.norm({ ...v.scale(flat, Math.hypot(e.location.x - from.x, e.location.z - from.z)), y: e.location.y + 0.9 - from.y }) : flat;
          ctx.bolt({ from, dir, range: 8, speed: 1.4, style: "wake", mote: "spark", model: "throwing_knife", modelScale: 0.8, element: "steel", size: 0.12, skip: hit,   // one knife in each mob, also in one that stands where they start
            hits: { damage: 4 },
            onHit(hitResult) {
              const e = hitResult?.entity;
              if (e && !hit.includes(e.id)) { hit.push(e.id); if (gained < 3) { gained++; ctx.addCombo(1); } l.land(ctx.hitEntity(e)); }
            } }).then?.(() => { if (--left === 0) l.done(); });
        }
        ctx.later(20, () => l.done());
        return l.promise;
      },
    },
  },
};
