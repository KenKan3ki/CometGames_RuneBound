// Runebound Bard: the crowd goes cold.
export default {
  id: "song_frost",
  type: "spell",
  cls: "bard",
  only: "instrument",
  shapes: ["song"], does: ["damage", "hits"],   // which runes work on it (engine/runes.js)
  element: "frost",
  name: "Song of Frost",
  description: "Starts a song that keeps playing: it gets colder with every note. Use it again to stop the song.",
  level: 35,
  cost: 0,
  song: {
    start: 10, drain: 3,
    pulse(ctx, allies, mobs, solo) {
      const me = ctx.player.location, bite = Math.floor(ctx.now / 20) % 2 === 0, cold = ctx.ticking();
      for (const e of mobs) { cold.apply(e, { damage: bite ? 1 + (ctx.mod?.songUp ?? 0) : 0, slow: [30, 0] }, ctx.v.sub(e.location, me), "frost"); ctx.rise(e.location, "frost", { count: 4, radius: 0.4, size: 0.13, life: 0.8 }); }
      ctx.wave(ctx.v.up(me, 0.15), "frost", { radius: 1, count: 24, speed: 6, size: 0.15, life: 0.7 });
    },
  },
  icon: { art16: true, glyph: [], colors: ["#a4d2f8", "#eef1f3"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:snowball"],
  stats: [{ icon: "damage", value: "0.5 heart", caption: "in 2 sec" }, { icon: "area", value: "6 blocks", caption: "area" }],
  tools: {
    instrument: {
      text: "Starting it costs 10 Inspiration, then it uses 3 Inspiration a second. Mobs within 6 blocks of you are chilled (Slowness I) and take half a heart every 2 seconds. On Hit a mob, it plays until your Inspiration runs out.",
      cast(ctx) {
        if (ctx.song("song_frost") === "playing") return undefined;
        ctx.sound("note.chime", ctx.player.location, { volume: 0.8, pitch: 1.6 });
        ctx.later(4, () => ctx.sound("note.chime", ctx.player.location, { volume: 0.8, pitch: 1.2 }));
        return { point: ctx.v.up(ctx.player.location, 1) };
      },
    },
  },
};
