// Runebound Bard: a slow song that heals you and the players near you.
export default {
  id: "song_of_mending",
  type: "spell",
  cls: "bard",
  only: "instrument",
  shapes: ["song"], does: ["radius", "heal"],   // which runes work on it (engine/runes.js)
  element: "nature",
  name: "Song of Mending",
  description: "Starts a song that keeps playing: you and your party near you heal a little every second. Use it again to stop the song.",
  level: 4,
  cost: 0,
  song: {
    start: 10, drain: 3,
    pulse(ctx, allies, mobs, solo) {
      for (const p of allies) ctx.heal(p, 1);
      if (solo) for (const e of mobs) ctx.effect(e, "weakness", 50, 0);
    },
  },
  icon: { art16: true, glyph: [], colors: ["#7cc85a", "#c8302a"] },
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:glistering_melon_slice"],
  stats: [{ icon: "heal", value: "0.5 heart", caption: "a second" }, { icon: "area", value: "8 blocks", caption: "area" }],
  tools: {
    instrument: {
      text: "Starting it costs 10 Inspiration, then it uses 3 Inspiration a second. You and your party within 8 blocks heal half a heart every second. If no party member is near you, hostile mobs within 6 blocks get Weakness. On Hit a mob, it plays until your Inspiration runs out.",
      cast: (ctx) => { if (ctx.song("song_of_mending") === "playing") return undefined; ctx.sound("note.harp", ctx.player.location, { volume: 0.8, pitch: 0.8 }); return { point: ctx.v.up(ctx.player.location, 1) }; },
    },
  },
};
