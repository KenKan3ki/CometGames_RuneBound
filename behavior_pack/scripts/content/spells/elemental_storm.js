// Runebound Mage: all four at once.
export default {
  id: "elemental_storm",
  type: "spell",
  kind: "active",
  cls: "mage",
  only: "wand",
  shapes: ["area"], does: ["damage", "hits", "radius", "reach"], noRunes: ["linger", "twin", "force", "pull"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Elemental Storm",
  description: "Everything you know, in one cloud. Water, lightning, frost and fire come down in turn, and each one makes the next one worse.",
  level: 50,
  cost: 110,
  icon: { art16: true, glyph: [], colors: ["#2b1d3f", "#ffd64f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:blaze_powder", "minecraft:ice", "minecraft:lapis_lazuli", "minecraft:copper_ingot"],
  stats: [{ icon: "damage", value: "1.5 hearts", caption: "a second" }, { icon: "damage", value: "3 hearts", caption: "by Melt" }, { icon: "time", value: "8 sec", caption: "lasts" }, { icon: "area", value: "8 blocks", caption: "area" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    wand: {
      text: "Falls up to 16 blocks away, where you look. For 8 seconds, mobs within 8 blocks of its middle take 1.5 hearts a second: water, lightning, frost, fire, and then the same again. So they're Wet, then Shocked, then Chilled, and then they Melt for 3 hearts more.",
      cast(ctx) {
        const { v } = ctx, far = ctx.reach(16), e = ctx.foe(far, 0.9), at = ctx.fromImpact ? { ...ctx.center } : ctx.groundAt(e ? { ...e.location } : ctx.ray(far).point), r = ctx.area(8), hit = ctx.sure(), first = ctx.mobsNear(at, r)[0], turn = ["water", "storm", "frost", "fire"];
        const about = (d) => { const a = Math.random() * 6.28, q = Math.sqrt(Math.random()) * d; return { x: Math.cos(a) * q, y: 0, z: Math.sin(a) * q }; };
        ctx.sound("ambient.weather.thunder", at, { volume: 0.7, pitch: 1.3 });
        for (let k = 0; k < 8; k++) ctx.later(k * 20 + 6, () => {
          const el = turn[k % 4], mobs = ctx.mobsNear(at, r);
          for (let j = 0; j < 4; j++) ctx.later(j * 5, () => {
            ctx.smoke(v.up(at, 6), "storm", { count: 9, speed: 0.4, size: 0.7, radius: r * 0.75, life: 0.9, color: [0.3, 0.27, 0.4] });
            for (let n = 0; n < 5; n++) {
              const p = v.add(at, about(r * 0.95));
              if (el === "storm") { if (n < 2) ctx.zap(v.up(p, 6), v.up(p, 0.2)); }
              else if (el === "fire") ctx.rise(p, "fire", { count: 5, radius: 0.4, size: 0.26, life: 0.7 });
              else ctx.streak(v.add(p, { x: -0.5, y: 5.6, z: 0 }), v.up(p, 0.3), el, { step: 0.55, size: el === "water" ? 0.17 : 0.2 });
            }
          });
          ctx.wave(v.up(at, 0.2), el, { radius: 0.6, count: 40, speed: r * 1.8, size: 0.2, life: 0.55 });
          ctx.sound({ water: "random.splash", storm: "random.explode", frost: "random.glass", fire: "mob.blaze.shoot" }[el], at, { volume: 0.7, pitch: el === "storm" ? 1.5 : 0.9 });
          for (const m of mobs) { if (el === "storm") ctx.zap(v.up(m.location, 6), v.up(m.location, 1)); hit.apply(m, { damage: 3, ...(el === "fire" ? { burn: 2 } : {}) }, v.sub(m.location, at), el); }
        });
        return ctx.hitEntity(first) ?? { point: v.up(at, 1) };
      },
    },
  },
};
