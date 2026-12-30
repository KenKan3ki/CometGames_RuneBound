// Runebound Cleric: morning comes in three places.
export default {
  id: "pillars_of_dawn",
  type: "spell",
  kind: "active",
  cls: "cleric",
  only: "sceptre",
  shapes: ["area"], does: ["damage", "hits", "radius", "reach"], noRunes: ["linger", "pull"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Pillars of Dawn",
  description: "Three pillars of light come down, one after the other, side by side.",
  level: 38,
  cost: 50,
  icon: { art16: true, glyph: [], colors: ["#ffd64f", "#f0821e"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:gold_ingot", "minecraft:gold_ingot", "minecraft:glowstone_dust"],
  stats: [{ icon: "damage", value: "5 hearts", caption: "each pillar" }, { icon: "damage", value: "3", caption: "pillars" }, { icon: "area", value: "2 blocks", caption: "each" }, { icon: "reach", value: "20 blocks", caption: "reach" }],
  tools: {
    sceptre: {
      text: "The first lands where you look, up to 20 blocks away, and the others 3 blocks to its left and right. Each one deals 5 hearts within 2 blocks. A mob can only be hit by one.",
      cast(ctx) {
        const { v } = ctx, far = ctx.reach(20), e = ctx.foe(far, 0.9), mid = ctx.fromImpact ? { ...ctx.center } : ctx.groundAt(e ? { ...e.location } : ctx.ray(far).point), side = v.rotY(ctx.flatDir, 90), r = ctx.area(2), seen = new Set(), l = ctx.landLater();
        [0, -1, 1].forEach((s, k) => {
          const spot = s ? ctx.groundAt(v.up(v.add(mid, v.scale(side, s * 3)), 1)) : mid, t0 = 4 + k * 6;
          ctx.later(k * 6, () => ctx.wave(v.up(spot, 0.1), "gold", { radius: r, count: 22, speed: -r * 2, size: 0.16, life: 0.35 }));
          ctx.later(t0, () => {
            for (let h = 0; h < 9; h++) for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2 + h * 0.5; ctx.glow(v.add(spot, { x: Math.cos(a) * r * 0.45, y: h * 0.8, z: Math.sin(a) * r * 0.45 }), h % 2 ? "gold" : "holy", { size: 0.62, life: 0.75 }); }
            ctx.wave(v.up(spot, 0.15), "gold", { radius: 0.5, count: 26, speed: 5, size: 0.2, life: 0.4 });
            ctx.sound("beacon.power", spot, { volume: 1, pitch: 0.9 + k * 0.2 }); ctx.sound("random.anvil_land", spot, { volume: 0.3, pitch: 0.7 });
            for (const m of ctx.mobsNear(spot, r)) { if (seen.has(m.id)) continue; seen.add(m.id); ctx.apply(m, { damage: 10, up: 0.25 }, v.sub(m.location, spot), "holy"); l.land(ctx.hitEntity(m)); }
            if (k === 2) { l.land({ point: v.up(mid, 1) }); l.done(); }
          });
        });
        return l.promise;
      },
    },
  },
};
