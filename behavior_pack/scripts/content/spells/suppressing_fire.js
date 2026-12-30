// Runebound Ranger: keep their heads down.
export default {
  id: "suppressing_fire",
  type: "spell",
  kind: "active",
  cls: "ranger",
  only: "bow",
  shapes: ["shot"], does: ["damage", "hits", "lasts"], noRunes: ["pierce", "fork", "ricochet", "homing"],   // which runes work on it (engine/runes.js)
  name: "Suppressing Fire",
  description: "Arrows leave your bow by themselves, one after the other, wherever you look. Keep your eyes on the target.",
  level: 38,
  cost: 40,
  canCast: (ctx) => (ctx.pressed || !ctx.running("suppress") ? undefined : "~still shooting"),
  icon: { art16: true, glyph: [], colors: ["#94612f", "#eef1f3"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:arrow", "minecraft:arrow", "minecraft:string"],
  stats: [{ icon: "damage", value: "16", caption: "arrows" }, { icon: "damage", value: "2 hearts", caption: "each" }, { icon: "time", value: "4 sec", caption: "lasts" }],
  tools: {
    bow: {
      text: "For 4 seconds, an arrow flies where you look every quarter second, 16 in all. Each one deals about 2 hearts.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, l = ctx.landLater(), end = ctx.lasts(80);
        ctx.during("suppress", end, 5, (k) => {
          const side = v.rotY(v.flat(p.getViewDirection()), 90);
          ctx.quickArrow({ speed: 2, straight: true, full: 4, onMob(e) { l.land(ctx.hitEntity(e)); } });
          ctx.sound("random.bow", p.location, { volume: 0.7, pitch: 1.3 + (k % 3) * 0.1 });
          ctx.glow(v.add(v.add(p.getHeadLocation(), v.scale(p.getViewDirection(), 0.9)), v.scale(side, (k % 2 ? 0.2 : -0.2))), "steel", { size: 0.2, life: 0.15 });
        });
        ctx.later(end + 40, () => l.done());
        return l.promise;
      },
    },
  },
};
