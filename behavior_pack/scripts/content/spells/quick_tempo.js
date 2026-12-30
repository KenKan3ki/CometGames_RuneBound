// Runebound Bard: a kill speeds up your songs.
export default {
  id: "quick_tempo",
  type: "spell",
  cls: "bard",
  only: "instrument",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Quick Tempo",
  description: "Your songs speed up and work better for a few seconds. Made for armor, on Kill a mob, so each kill gives the music a push.",
  level: 7,
  cost: 5,
  canCast: (ctx) => (ctx.songsPlaying() ? undefined : "You aren't playing a song"),
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#ffd64f"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:redstone"],
  stats: [{ icon: "time", value: "5 sec", caption: "lasts" }, { icon: "heal", value: "1 level", caption: "stronger" }],
  tools: {
    instrument: {
      text: "For 5 seconds every song you're playing works 1 level stronger: Strength II in place of Strength I, for example. It does nothing without a song.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location;
        ctx.quickTempo(ctx.lasts(100));
        for (let t = 0; t < ctx.lasts(100); t += 10) ctx.later(t + 1, () => ctx.rise(v.up(ctx.player.location, 1.4), "gold", { count: 4, radius: 0.7, size: 0.14, life: 0.6, speed: 2.5 }));
        [0, 3, 6].forEach((t, k) => ctx.later(t + 1, () => ctx.sound("note.harp", ctx.player.location, { volume: 0.9, pitch: 1 + k * 0.26 })));
        ctx.notify("§6♪ Quick Tempo: §7your songs are stronger", 40);
        return { point: v.up(me, 1) };
      },
    },
  },
};
