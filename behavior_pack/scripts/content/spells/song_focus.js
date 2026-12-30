// Runebound Bard: everyone's head is clear.
export default {
  id: "song_focus",
  type: "spell",
  cls: "bard",
  only: "instrument",
  shapes: ["song"], does: ["radius"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Song of Focus",
  description: "Starts a song that keeps playing: heads clear, and every class finds its strength sooner. Use it again to stop the song.",
  level: 29,
  cost: 0,
  song: {
    start: 10, drain: 3,
    pulse(ctx, allies, mobs, solo) {
      for (const p of allies) { ctx.fillFaster(p, (solo ? 2 : 1.25) + 0.25 * (ctx.mod?.songUp ?? 0), 30); for (let k = 0; k < 5; k++) { const a = k * 1.257 + (ctx.now % 60) * 0.1; ctx.glow(ctx.v.add(p.location, { x: Math.cos(a) * 0.42, y: 2.15, z: Math.sin(a) * 0.42 }), "arcane", { size: 0.13, life: 1, color: [0.45, 0.75, 1] }); } }
    },
  },
  icon: { art16: true, glyph: [], colors: ["#7ab8f5", "#ffd64f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:lapis_lazuli"],
  stats: [{ icon: "mana", value: "+25%", caption: "together" }, { icon: "mana", value: "twice", caption: "alone" }, { icon: "area", value: "8 blocks", caption: "area" }],
  tools: {
    instrument: {
      text: "Starting it costs 10 Inspiration, then it uses 3 Inspiration a second. The class bars of you and your party within 8 blocks fill 25% faster. If no party member is near you, yours fills twice as fast. On Hit a mob, it plays until your Inspiration runs out.",
      cast(ctx) {
        if (ctx.song("song_focus") === "playing") return undefined;
        ctx.sound("note.bell", ctx.player.location, { volume: 0.7, pitch: 1.2 });
        ctx.later(4, () => ctx.sound("note.bell", ctx.player.location, { volume: 0.7, pitch: 1.6 }));
        return { point: ctx.v.up(ctx.player.location, 1) };
      },
    },
  },
};
