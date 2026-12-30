// Runebound Bard: a note so high that stone cracks.
export default {
  id: "shatter_pitch",
  type: "spell",
  kind: "active",
  cls: "bard",
  only: "instrument",
  shapes: ["strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Shatter Pitch",
  description: "Play one note so high that glass, ice and stone can't take it.",
  level: 22,
  cost: 25,
  icon: { art16: true, glyph: [], colors: ["#a4d2f8", "#7d50d0"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:glass"],
  stats: [{ icon: "damage", value: "4 hearts", caption: "damage" }, { icon: "damage", value: "8 hearts", caption: "stone, ice" }, { icon: "reach", value: "14 blocks", caption: "reach" }],
  tools: {
    instrument: {
      text: "The mob you look at, up to 14 blocks away, takes 4 hearts. Frozen mobs, golems, shulkers and mobs made of stone or ice take double, 8 hearts.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(14), 0.85);
        if (!e) { ctx.warn("§7Look at a mob to break it"); return undefined; }
        const brittle = /golem|shulker|guardian|silverfish|creaking|breeze|stray|dunelatch/.test(e.typeId) || ctx.isFrozen(e), from = v.up(ctx.player.location, 1.4), to = v.up(e.location, 1), d = v.sub(to, from), n = Math.max(3, Math.round(v.len(d) / 0.35));
        for (let k = 1; k <= n; k++) ctx.glow(v.add(v.add(from, v.scale(d, k / n)), { x: 0, y: Math.sin(k * 2.6) * 0.16, z: 0 }), k % 2 ? "arcane" : "holy", { size: 0.13, life: 0.3 });   // a line that trembles
        ctx.sound("note.pling", from, { volume: 1, pitch: 2 }); ctx.sound("note.chime", from, { volume: 1, pitch: 2 });
        ctx.sound("random.glass", to, { volume: 1, pitch: brittle ? 0.8 : 1.3 });
        ctx.shard(to, brittle ? "frost" : "arcane", { count: brittle ? 30 : 14, speed: brittle ? 7 : 4, size: 0.13 });
        if (brittle) { ctx.debris(to, "earth", { count: 18, speed: 5, size: 0.1 }); ctx.shake(0.15, 0.2); ctx.notify("§bShattered!", 25); }
        ctx.apply(e, { damage: brittle ? 16 : 8, knock: 0.2 }, d, "arcane");
        return ctx.hitEntity(e);
      },
    },
  },
};
