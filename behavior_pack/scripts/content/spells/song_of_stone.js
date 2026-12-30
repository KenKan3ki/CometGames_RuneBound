// Runebound Bard: a slow, heavy song that makes you hard to hurt.
export default {
  id: "song_of_stone",
  type: "spell",
  cls: "bard",
  only: "instrument",
  shapes: ["song"], does: ["radius"],   // which runes work on it (engine/runes.js)
  element: "earth",
  name: "Song of Stone",
  description: "Starts a song that keeps playing: you and your party near you take less damage. Use it again to stop the song.",
  level: 5,
  cost: 0,
  song: {
    start: 10, drain: 2,
    pulse(ctx, allies, mobs, solo) {
      for (const p of allies) ctx.effect(p, "resistance", 50, 0);
      if (solo) for (const e of mobs) ctx.effect(e, "slowness", 50, 1);
    },
  },
  icon: { art16: true, glyph: [], colors: ["#7c7f8a", "#55a036"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:cobblestone"],
  stats: [{ icon: "area", value: "8 blocks", caption: "area" }],
  tools: {
    instrument: {
      text: "Starting it costs 10 Inspiration, then it uses 2 Inspiration a second. You and your party within 8 blocks get Resistance I (20% less damage). If no party member is near you, hostile mobs within 6 blocks get Slowness II. On Hit a mob, it plays until your Inspiration runs out.",
      cast(ctx) {
        if (ctx.song("song_of_stone") === "playing") return undefined;
        ctx.sound("note.didgeridoo", ctx.player.location, { volume: 0.9, pitch: 0.7 });
        return { point: ctx.v.up(ctx.player.location, 1) };
      },
    },
  },
};
