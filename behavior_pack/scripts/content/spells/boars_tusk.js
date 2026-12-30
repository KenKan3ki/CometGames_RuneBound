// Runebound Barbarian: a hit that tosses a mob up.
export default {
  id: "boars_tusk",
  type: "spell",
  kind: "strike",
  cls: "barbarian",
  only: "axe",
  shapes: ["strike"], does: ["damage", "hits"],   // which runes work on it (engine/runes.js)
  name: "Boar's Tusk",
  description: "You hook a mob from below like a boar and toss it into the air.",
  level: 9,
  charge: 5,
  icon: { art16: true, glyph: [], colors: ["#e8dcc0", "#8e1a1a"] },   // art_scripts/scroll_redesign/pictures
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:porkchop"],
  stats: [{ icon: "damage", value: "1 heart", caption: "damage" }, { icon: "damage", value: "1.5 hearts", caption: "fall" }],
  tools: {
    axe: {
      text: "The mob you hit takes 1 more heart and is tossed about 6 blocks high. Most mobs take about 1.5 hearts more when they land.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(3), 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const at = v.up(e.location, 0.5);
        ctx.apply(e, { damage: 2, up: 1.15, knock: 0.05 }, ctx.flatDir, "steel");
        ctx.debris(at, "earth", { count: 12, speed: 5, size: 0.09 });
        for (let k = 0; k < 5; k++) ctx.later(k, () => ctx.glow(v.up(at, k * 0.5), "steel", { size: 0.24 - k * 0.03, life: 0.3 }));
        ctx.sound("mob.hoglin.attack", at, { volume: 0.8, pitch: 1.1 });
        ctx.shake(0.1, 0.12);
        return ctx.hitEntity(e);
      },
    },
  },
};
