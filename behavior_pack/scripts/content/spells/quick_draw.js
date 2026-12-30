// Runebound Ranger: three arrows, one behind the other.
export default {
  id: "quick_draw",
  type: "spell",
  kind: "active",
  cls: "ranger",
  only: "bow",
  shapes: ["shot"], does: ["damage", "hits"],   // which runes work on it (engine/runes.js)
  name: "Quick Draw",
  description: "Shoot three arrows, one right after the other, along the same line. Good against one tough mob.",
  level: 5,
  cost: 15,
  icon: { art16: true, glyph: [], colors: ["#94612f", "#d4372f"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:arrow", "minecraft:arrow"],
  stats: [{ icon: "damage", value: "3", caption: "arrows" }, { icon: "damage", value: "3 hearts", caption: "each" }],
  tools: {
    bow: {
      text: "Fires 3 arrows in half a second. Each one deals about 3 hearts, also when they all hit the same mob.",
      cast(ctx) {
        const l = ctx.landLater(), { dir } = ctx;
        let left = 3;
        const done = () => { if (--left === 0) l.done(); };
        for (const t of [3, 7, 11]) ctx.later(t, () => {
          const from = ctx.fromImpact ? ctx.origin : ctx.player.getHeadLocation();
          ctx.sound("random.bow", from, { volume: 0.9, pitch: 1.1 + t * 0.04 });
          ctx.shootArrow({ from: ctx.v.add(from, ctx.v.scale(dir, 0.9)), dir, speed: 3, full: 6,   // full: right behind another one, it still hurts (arrows.js)
            onMob(e) { l.land(ctx.hitEntity(e)); done(); }, onBlock: done });
        });
        ctx.later(80, () => l.done());
        return l.promise;
      },
    },
  },
};
