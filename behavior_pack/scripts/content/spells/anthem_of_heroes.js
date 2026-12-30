// Runebound Bard: the one they'll remember.
export default {
  id: "anthem_of_heroes",
  type: "spell",
  cls: "bard",
  only: "instrument",
  shapes: ["song"], does: ["radius"],   // which runes work on it (engine/runes.js)
  name: "Anthem of Heroes",
  description: "Starts one great song that keeps playing: you and your party near you hit harder and take less damage. It's so big that no other song fits beside it. Use it again to stop it.",
  level: 41,
  cost: 0,
  song: {
    start: 15, drain: 5, places: 2,
    pulse(ctx, allies) {
      for (const p of allies) { ctx.effect(p, "strength", 50, 1); ctx.effect(p, "resistance", 50, 0); ctx.rise(p.location, "gold", { count: 5, radius: 0.5, size: 0.14, life: 0.9 }); }
      ctx.wave(ctx.v.up(ctx.player.location, 0.15), "gold", { radius: 0.8, count: 28, speed: 7, size: 0.16, life: 0.8 });
    },
  },
  icon: { art16: true, glyph: [], colors: ["#ffd64f", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:gold_ingot", "minecraft:shield"],
  stats: [{ icon: "area", value: "8 blocks", caption: "area" }, { icon: "mana", value: "both", caption: "places" }],
  tools: {
    instrument: {
      text: "Starting it costs 15 Inspiration, then it uses 5 Inspiration a second. You and your party within 8 blocks get Strength II and Resistance I. It takes both song places, so the songs you were playing stop, and starting another one stops it. On Hit a mob, it plays until your Inspiration runs out.",
      cast(ctx) {
        if (ctx.song("anthem_of_heroes") === "playing") return undefined;
        [1, 1.25, 1.5, 2].forEach((pitch, k) => ctx.later(k * 4, () => ctx.sound("note.trumpet", ctx.player.location, { volume: 0.8, pitch: pitch * 0.75 })));
        ctx.sound("note.bd", ctx.player.location, { volume: 1, pitch: 0.8 });
        return { point: ctx.v.up(ctx.player.location, 1) };
      },
    },
  },
};
