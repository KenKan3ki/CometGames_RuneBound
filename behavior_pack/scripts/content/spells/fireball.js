// Runebound Mage: a slow, big ball of fire that bursts.
export default {
  id: "fireball",
  type: "spell",
  kind: "active",
  cls: "mage",
  only: "wand",
  shapes: ["shot", "area"], does: ["damage", "hits", "reach", "radius"],   // which runes work on it (engine/runes.js)
  element: "fire",
  name: "Fireball",
  description: "Throw a big, slow ball of fire. It bursts where it lands and hurts every mob close by. It breaks no blocks and never hurts you.",
  level: 10,
  cost: 24,
  icon: { art16: true, glyph: [], colors: ["#f0821e", "#ffd64f"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:fire_charge"],
  stats: [{ icon: "damage", value: "4 hearts", caption: "damage" }, { icon: "time", value: "3 sec", caption: "burning" }, { icon: "area", value: "3 blocks", caption: "area" }, { icon: "reach", value: "24 blocks", caption: "reach" }],
  tools: {
    wand: {
      text: "Flies up to 24 blocks, about half as fast as Firebolt. Where it lands, every mob within 3 blocks takes 4 hearts, burns for 3 seconds and is thrown back.",
      cast(ctx) {
        const { v } = ctx;
        const burst = (at, hit) => {
          const r = ctx.area(3);
          ctx.wave(at, "fire", { radius: 0.4, count: 44, speed: r * 2.4, size: 0.24, life: 0.45 });
          ctx.burst(at, "fire", { count: 30, speed: 6, size: 0.22, life: 0.6 });
          ctx.smoke(at, "fire", { count: 12, speed: 2.2, size: 0.32, radius: 0.8, life: 1.2, color: [0.35, 0.32, 0.31] });
          ctx.sound("random.explode", at, { volume: 0.9, pitch: 1.1 });
          ctx.shake(0.15, 0.25);
          for (const e of ctx.mobsNear(at, r)) if (e.id !== hit?.id) ctx.apply(e, { damage: 8, burn: 3, knock: 0.7, up: 0.25 }, v.sub(e.location, at), "fire");
        };
        return ctx.bolt({ element: "fire", style: "comet", speed: 0.8, size: 0.42, model: "fire_charge", modelScale: 1.7, castSound: "mob.ghast.fireball",
          hits: { damage: 8, burn: 3, knock: 0.7, up: 0.25 }, onHit(hit) { burst(hit.point, hit.entity); }, onEnd(at) { burst(at); } });
      },
    },
  },
};
