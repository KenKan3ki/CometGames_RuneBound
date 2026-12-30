// Runebound Bard: a quick song. You and the players near you move and swing faster; alone, it slows mobs.
export default {
  id: "song_of_haste",
  type: "spell",
  cls: "bard",
  only: "instrument",
  shapes: ["song"], does: ["radius"],   // which runes work on it (engine/runes.js)
  element: "wind",
  name: "Song of Haste",
  description: "Starts a song that keeps playing: you and your party near you move and swing faster. Use it again to stop the song.",
  level: 2,
  cost: 0,
  song: {
    start: 5, drain: 2,
    pulse(ctx, allies, mobs, solo) {
      for (const p of allies) { ctx.effect(p, "speed", 50, 0); ctx.effect(p, "haste", 50, 0); }
      if (solo) for (const e of mobs) ctx.effect(e, "slowness", 50, 0);
    },
  },
  icon: { art16: true, glyph: [], colors: ["#9aa6b2", "#e2e8ee"] },
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:sugar"],
  stats: [{ icon: "area", value: "8 blocks", caption: "area" }],
  tools: {
    instrument: {
      text: "Starting it costs 5 Inspiration, then it uses 2 Inspiration a second. You and your party within 8 blocks get Speed I and Haste I. If no party member is near you, hostile mobs within 6 blocks get Slowness. On Hit a mob, it plays until your Inspiration runs out.",
      cast: (ctx) => { if (ctx.song("song_of_haste") === "playing") return undefined; ctx.sound("note.flute", ctx.player.location, { volume: 0.8, pitch: 1.2 }); return { point: ctx.v.up(ctx.player.location, 1) }; },
    },
  },
};
