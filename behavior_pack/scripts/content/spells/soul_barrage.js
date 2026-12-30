// Runebound Necromancer: eight of them, and they're hungry.
export default {
  id: "soul_barrage",
  type: "spell",
  kind: "active",
  cls: "necromancer",
  only: "scythe",
  shapes: ["shot"], does: ["damage", "hits", "reach"], noRunes: ["orbit", "homing"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Soul Barrage",
  description: "Let eight souls out at once. Each one picks a mob and hunts it down.",
  level: 41,
  cost: 7,
  icon: { art16: true, glyph: [], colors: ["#8df0ee", "#2b1d3f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:soul_sand", "minecraft:soul_sand", "minecraft:bone", "minecraft:bone"],
  stats: [{ icon: "damage", value: "1.5 hearts", caption: "each soul" }, { icon: "damage", value: "8", caption: "souls" }, { icon: "reach", value: "24 blocks", caption: "reach" }],
  tools: {
    scythe: {
      text: "8 souls fly up to 24 blocks and chase mobs in front of you, each its own as long as there are enough. Each deals 1.5 hearts.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, sure = ctx.sure(), l = ctx.landLater(), n = 8, far = ctx.reach(24), teal = [0.45, 0.95, 0.92];
        let left = n;
        const prey = ctx.inFront(far, 0.35).sort((a, b) => v.dist(a.location, me) - v.dist(b.location, me)).slice(0, n);
        ctx.sound("mob.phantom.idle", me, { volume: 1, pitch: 0.8 });
        for (let k = 0; k < n; k++) ctx.later(k * 2, () => {
          const aim = v.rotY(ctx.aimed(far), (k - 3.5) * 9), from = v.add(v.up(ctx.here, 1.3), v.scale(aim, 0.6)), e = prey.filter((m) => m.isValid)[k % (prey.length || 1)], dir = e ? v.norm(v.sub(v.up(e.location, 1), from)) : aim;
          ctx.sound("particle.soul_escape", from, { volume: 1, pitch: 0.7 + k * 0.08 });
          const go = sure.bolt({ element: "shadow", style: "comet", from, dir, speed: 1.1, range: far, homing: 7, size: 0.26, color: teal, hits: { damage: 3 } });
          go?.then((h) => { l.land(h); if (--left === 0) l.done(); });
        });
        return l.promise;
      },
    },
  },
};
