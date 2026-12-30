// Runebound Bard: a song that lets you breathe under water.
export default {
  id: "song_of_tides",
  type: "spell",
  cls: "bard",
  only: "instrument",
  shapes: ["song"], does: ["radius"],   // which runes work on it (engine/runes.js)
  element: "water",
  name: "Song of Tides",
  description: "Starts a song that keeps playing: you and your party near you can breathe and see under water. Use it again to stop the song.",
  level: 11,
  cost: 0,
  song: {
    start: 5, drain: 1,
    pulse(ctx, allies, mobs, solo) {
      for (const p of allies) ctx.effect(p, "conduit_power", 60, 0);
      if (solo) for (const e of mobs) { ctx.apply(e, {}, ctx.v.sub(e.location, ctx.player.location), "water"); ctx.burst(ctx.v.up(e.location, 1.2), "water", { count: 6, speed: 1.5, size: 0.12, gravity: -6 }); }
    },
  },
  icon: { art16: true, glyph: [], colors: ["#3a76d0", "#2aaab4"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:kelp"],
  stats: [{ icon: "area", value: "8 blocks", caption: "area" }],
  tools: {
    instrument: {
      text: "Starting it costs 5 Inspiration, then it uses 1 Inspiration a second. You and your party within 8 blocks get Conduit Power: under water you breathe, see clearly and dig faster. If no party member is near you, hostile mobs within 6 blocks stay Wet, and a fire on them goes out. On Hit a mob, it plays until your Inspiration runs out.",
      cast(ctx) {
        if (ctx.song("song_of_tides") === "playing") return undefined;
        ctx.sound("note.iron_xylophone", ctx.player.location, { volume: 0.8, pitch: 0.8 });
        ctx.sound("random.splash", ctx.player.location, { volume: 0.4, pitch: 1.4 });
        return { point: ctx.v.up(ctx.player.location, 1) };
      },
    },
  },
};
