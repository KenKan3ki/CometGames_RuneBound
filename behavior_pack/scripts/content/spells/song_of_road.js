// Runebound Bard: a walking song for long roads.
export default {
  id: "song_of_road",
  type: "spell",
  cls: "bard",
  only: "instrument",
  shapes: ["song"], does: ["radius"],   // which runes work on it (engine/runes.js)
  element: "wind",
  name: "Song of the Road",
  description: "Starts a song that keeps playing: out of a fight, you and your party near you run faster and get less hungry. Use it again to stop the song.",
  level: 15,
  cost: 0,
  song: {
    start: 5, drain: 1,
    pulse(ctx, allies, mobs, solo) {
      const quiet = (p) => ctx.now - ctx.lastFight(p) > 100;
      for (const p of allies) if (quiet(p)) { ctx.effect(p, "speed", 50, 1); if (Math.floor(ctx.now / 20) % 5 === 0) { try { p.addEffect("saturation", 1, { amplifier: 0, showParticles: false }); } catch { /* left */ } } }
    },
  },
  icon: { art16: true, glyph: [], colors: ["#55a036", "#94612f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:leather"],
  stats: [{ icon: "area", value: "8 blocks", caption: "area" }, { icon: "time", value: "5 sec", caption: "its rest" }],
  tools: {
    instrument: {
      text: "Starting it costs 5 Inspiration, then it uses 1 Inspiration a second. You and your party within 8 blocks get Speed II, and your hunger slowly fills up. It rests while you fight and for 5 seconds after. On Hit a mob, it plays until your Inspiration runs out.",
      cast(ctx) {
        if (ctx.song("song_of_road") === "playing") return undefined;
        ctx.sound("note.banjo", ctx.player.location, { volume: 0.8, pitch: 1 });
        ctx.later(4, () => ctx.sound("note.banjo", ctx.player.location, { volume: 0.8, pitch: 1.26 }));
        return { point: ctx.v.up(ctx.player.location, 1) };
      },
    },
  },
};
