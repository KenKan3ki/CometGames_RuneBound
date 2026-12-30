// Runebound Bard, basic skill: the one every new Bard gets on the first-start screen. A song: it keeps playing.
export default {
  id: "song_of_valor",
  type: "spell",
  cls: "bard",
  only: "instrument",
  shapes: ["song"], does: ["radius"],   // which runes work on it (engine/runes.js)
  element: "fire",
  name: "Song of Valor",
  description: "Starts a song that keeps playing: you and your party near you hit harder. Use it again to stop the song.",
  cost: 0,
  song: {
    start: 5, drain: 2,
    pulse(ctx, allies, mobs, solo) {
      for (const p of allies) ctx.effect(p, "strength", 50, 0);
      if (solo) for (const e of mobs) ctx.effect(e, "weakness", 50, 0);
    },
  },
  icon: { art16: true, glyph: [], colors: ["#e8473c", "#f0c040"] },   // drawn in tools/art_icons.py
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:stick"],
  stats: [{ icon: "area", value: "8 blocks", caption: "area" }],
  tools: {
    instrument: {
      text: "Starting it costs 5 Inspiration, then it uses 2 Inspiration a second. You and your party within 8 blocks get Strength I. If no party member is near you, hostile mobs within 6 blocks get Weakness. On Hit a mob, it plays until your Inspiration runs out.",
      cast: (ctx) => { if (ctx.song("song_of_valor") === "playing") return undefined; ctx.sound("note.bell", ctx.player.location, { volume: 0.8, pitch: 1 }); return { point: ctx.v.up(ctx.player.location, 1) }; },
    },
  },
};
