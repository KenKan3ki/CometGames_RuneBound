// Runebound Bard: they hear it, and blame each other.
export default {
  id: "dissonance",
  type: "spell",
  kind: "active",
  cls: "bard",
  only: "instrument",
  shapes: ["area"], does: ["damage", "hits", "radius", "lasts"], noRunes: ["force", "pull", "linger"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Dissonance",
  description: "Play something so wrong that the mobs around you start hitting each other. Best with a crowd. Some mobs keep fighting each other after it.",
  level: 24,
  cost: 30,
  canCast: (ctx) => (ctx.pressed || !ctx.running("dissonance") ? undefined : "~still sounding"),
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#7d50d0"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:fermented_spider_eye"],
  stats: [{ icon: "damage", value: "1 heart", caption: "each hit" }, { icon: "time", value: "6 sec", caption: "lasts" }, { icon: "area", value: "8 blocks", caption: "area" }],
  tools: {
    instrument: {
      text: "For 6 seconds, mobs within 8 blocks of you hit the mob next to them every 2 seconds for 1 heart. A mob that's alone takes half of that from the noise. It needs no aim.",
      cast(ctx) {
        const { v } = ctx, r = ctx.area(8), first = ctx.mobsNear(ctx.here, r)[0], red = [0.95, 0.15, 0.35];
        const jar = () => { ctx.sound("note.bass", ctx.player.location, { volume: 1, pitch: 0.53 }); ctx.sound("note.pling", ctx.player.location, { volume: 0.7, pitch: 0.75 }); ctx.sound("note.bit", ctx.player.location, { volume: 0.5, pitch: 1.13 }); };
        const tick = ctx.ticking();
        ctx.during("dissonance", ctx.lasts(120), 40, () => {
          const me = ctx.player.location, mobs = ctx.mobsNear(me, r);
          jar();
          ctx.wave(v.up(me, 1), "arcane", { radius: 0.6, count: 34, speed: r * 1.7, size: 0.18, life: 0.5, color: red });
          for (const e of mobs) {
            const other = mobs.filter((o) => o.id !== e.id && o.isValid).sort((a, b) => v.dist(a.location, e.location) - v.dist(b.location, e.location))[0];
            if (!e.isValid) continue;
            ctx.glow(v.up(e.location, ctx.headOf(e) + 0.4), "arcane", { size: 0.26, life: 0.6, color: red });
            if (!other) { tick.apply(e, { damage: 1 }, v.sub(e.location, me), "arcane"); continue; }
            ctx.zap(v.up(e.location, 1.2), v.up(other.location, 1.2), "arcane");
            ctx.push(other, v.scale(v.flat(v.sub(e.location, other.location)), 0.22), 0.08);
            tick.blame(other, 2, e);
          }
        });
        return ctx.hitEntity(first) ?? { point: v.up(ctx.player.location, 1) };
      },
    },
  },
};
