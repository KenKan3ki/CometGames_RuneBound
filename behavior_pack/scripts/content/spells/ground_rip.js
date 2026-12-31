// Runebound Barbarian: you tear a rock out of the ground and throw it.
export default {
  id: "ground_rip",
  type: "spell",
  kind: "active",
  cls: "barbarian",
  only: "axe",
  shapes: ["shot", "area"], does: ["damage", "hits", "reach", "radius"],   // which runes work on it (engine/runes.js)
  name: "Ground Rip",
  description: "Tear a rock out of the ground and throw it in a high arc. It bursts where it lands. Your ground stays whole.",
  level: 16,
  cost: 25,
  icon: { art16: true, glyph: [], colors: ["#7c7f8a", "#94612f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:cobblestone", "minecraft:cobblestone", "minecraft:cobblestone"],
  stats: [{ icon: "damage", value: "3 hearts", caption: "damage" }, { icon: "area", value: "2.5 blocks", caption: "area" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    axe: {
      text: "The rock flies up to about 16 blocks. Every mob within 2.5 blocks of where it lands takes 3 hearts and is knocked back.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location;
        ctx.debris(v.up(v.add(me, v.scale(ctx.flatDir, 0.8)), 0.1), "earth", { count: 18, speed: 5, size: 0.1 });
        ctx.sound("dig.stone", me, { volume: 1, pitch: 0.5 });
        const land = (at, hit) => {
          const r = ctx.area(2.5);
          ctx.debris(at, "earth", { count: 24, speed: 6, size: 0.12 });
          ctx.wave(at, "earth", { radius: 0.4, count: 28, speed: r * 2.4, size: 0.2, life: 0.4 });
          ctx.smoke(at, "earth", { count: 8, speed: 2, size: 0.28, radius: 0.7, color: [0.55, 0.5, 0.45] });
          ctx.sound("random.explode", at, { volume: 0.6, pitch: 1.3 });
          ctx.shake(0.12, 0.2);
          for (const e of ctx.mobsNear(at, r)) if (e.id !== hit?.id) ctx.apply(e, { damage: 6, knock: 0.6, up: 0.2 }, v.sub(e.location, at), "steel");
        };
        const dir = v.norm(v.add(ctx.aimed(ctx.reach(16)), { x: 0, y: 0.24, z: 0 }));   // a little up, so it lands about where you look
        return ctx.bolt({ dir, element: "steel", style: "dart", speed: 1.15, gravity: 0.045, range: 26, size: 0.2, radius: 0.8, model: "boulder", modelScale: 0.8, castSound: "mob.irongolem.throw",
          hits: { damage: 6, knock: 0.6, up: 0.2 }, onHit(hit) { land(hit.point, hit.entity); }, onEnd(at) { land(at); } });
      },
    },
  },
};
