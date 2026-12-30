// Runebound Barbarian: a deep cut that keeps bleeding.
export default {
  id: "rend",
  type: "spell",
  kind: "strike",
  cls: "barbarian",
  only: "axe",
  shapes: ["strike", "area"], does: ["damage", "hits", "radius"],   // which runes work on it (engine/runes.js)
  name: "Rend",
  description: "A deep cut that makes every mob in front of you bleed.",
  level: 2,
  charge: 5,
  icon: { art16: true, glyph: [], colors: ["#8a6b45", "#c9b48a"] },   // drawn in tools/art_icons.py
  recipe: ["minecraft:paper", "minecraft:flint", "minecraft:redstone"],
  stats: [{ icon: "damage", value: "1.5 hearts", caption: "damage" }, { icon: "damage", value: "0.5 heart", caption: "a second" }, { icon: "time", value: "5 sec", caption: "bleeding" }, { icon: "area", value: "3 blocks", caption: "area" }],
  tools: {
    axe: {
      text: "Every mob within 3 blocks in front of you takes 1.5 hearts. Then they bleed: half a heart every second for 5 seconds.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, fwd = ctx.flatDir, r = ctx.area(3);
        ctx.slash("steel", "sweep", r);
        ctx.sound("game.player.attack.strong", me, { volume: 0.9, pitch: 0.7 });
        let first;
        for (const e of ctx.mobsNear(me, r)) {
          if (v.dot(v.norm(v.flat(v.sub(e.location, me))), fwd) < 0.3) continue;
          ctx.apply(e, { damage: 3 }, fwd, "steel");
          first ??= e;
          ctx.bleed(e, 5);
        }
        if (first) ctx.shake(0.08, 0.1);
        return ctx.hitEntity(first);
      },
    },
  },
};
