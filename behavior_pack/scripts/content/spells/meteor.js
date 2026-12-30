// Runebound Mage, a big skill for any trigger (0.24.1: it used to go only on Hold). It falls where you aim.
export default {
  id: "meteor",
  type: "spell",
  kind: "active",
  cls: "mage",
  only: "wand",
  shapes: ["area"], does: ["damage", "hits", "radius", "reach"], noRunes: ["ignite"],   // which runes work on it (engine/runes.js)
  element: "fire",
  name: "Meteor",
  description: "A meteor falls from the sky where you aim and explodes. Good on Hold right-click.",
  level: 9,          // the class level that unlocks it (the scroll is given then; it can also be crafted)
  cost: 40,
  icon: { glyph: ["......+#", ".....+##", "....+##.", "..###...", ".#####..", ".##+##..", ".#####..", "..###..."], colors: ["#e8590c", "#ffd8a8"] },
  recipe: ["minecraft:paper", "minecraft:magma_block", "minecraft:blaze_powder", "minecraft:obsidian"],
  stats: [{ icon: "damage", value: "6 hearts", caption: "damage" }, { icon: "time", value: "5 sec", caption: "burning" }, { icon: "area", value: "4 blocks", caption: "area" }, { icon: "reach", value: "32 blocks", caption: "reach" }],
  tools: {
    wand: {
      text: "Aim at a spot up to 32 blocks away. Every mob within 4 blocks of where the meteor lands takes 6 hearts and burns for 5 seconds.",
      cast(ctx) {
        const { v } = ctx, r = 4 * (ctx.mod.areaMult ?? 1);
        const aim = ctx.fromImpact ? { point: ctx.center } : ctx.ray(32 * (ctx.mod.rangeMult ?? 1));   // as a sub or after On Hit: right there
        const at = aim.entity ? aim.entity.location : aim.point;
        ctx.wave(v.up(at, 0.1), "fire", { radius: r, count: 32, speed: 0.2, size: 0.14, life: 1.2 });
        const boom = (point) => {
          ctx.wave(point, "fire", { radius: 0.5, count: 60, speed: r * 2, size: 0.24, life: 0.6, gravity: 1 });
          ctx.burst(point, "fire", { count: 30, speed: 5, size: 0.22, life: 0.6, gravity: -2 });
          ctx.sound("random.explode", point, { volume: 1, pitch: 0.8 });
          for (const e of ctx.mobsNear(point, r)) ctx.apply(e, { damage: 12, burn: 5, knock: 1, up: 0.4 }, v.sub(e.location, point), "fire");
          ctx.shake(0.35, 0.5);
        };
        return ctx.bolt({ element: "fire", from: v.up(at, 16), dir: { x: 0, y: -1, z: 0 }, range: 20, speed: 1.3, size: 0.6,
          model: "meteor", modelScale: 1.4, burstCount: 10, onHit: (hit) => boom(hit.point) });
      },
    },
  },
};
