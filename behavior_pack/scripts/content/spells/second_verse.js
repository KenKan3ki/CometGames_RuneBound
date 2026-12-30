// Runebound Bard: the band plays on by itself.
export default {
  id: "second_verse",
  type: "spell",
  kind: "active",
  cls: "bard",
  only: "instrument",
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  name: "Second Verse",
  description: "Your songs know the way by now and play on without you. While they do, your Inspiration is all for something else.",
  level: 25,
  cost: 20,
  canCast: (ctx) => (!ctx.songsPlaying() ? (ctx.pressed ? "No song is playing" : "~no song is playing") : ctx.pressed || !ctx.running("second_verse") ? undefined : "~still on"),
  icon: { art16: true, glyph: [], colors: ["#ffd64f", "#b23c94"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:book"],
  stats: [{ icon: "time", value: "10 sec", caption: "free songs" }],
  tools: {
    instrument: {
      text: "For 10 seconds, the songs you're playing use no Inspiration. You need a song that's playing.",
      cast(ctx) {
        const { v } = ctx, end = ctx.lasts(200), p = ctx.player;
        ctx.songsFree(end);
        ctx.during("second_verse", end, 8, (k) => { for (let j = 0; j < 2; j++) { const a = k * 0.6 + j * Math.PI; ctx.glow(v.add(p.location, { x: Math.cos(a) * 1.1, y: 1.4 + Math.sin(k * 0.8) * 0.25, z: Math.sin(a) * 1.1 }), j ? "gold" : "arcane", { size: 0.24, life: 0.45 }); } });
        [0, 4, 8, 12].forEach((t, k) => ctx.later(t + 1, () => ctx.sound("note.harp", p.location, { volume: 1, pitch: [1, 1.25, 1.5, 2][k] })));
        ctx.wave(v.up(p.location, 1), "gold", { radius: 0.4, count: 24, speed: 4, size: 0.17, life: 0.5 });
        ctx.notify("§6♪ Second verse: your songs are free", 40);
        return { point: v.up(p.location, 1) };
      },
    },
  },
};
