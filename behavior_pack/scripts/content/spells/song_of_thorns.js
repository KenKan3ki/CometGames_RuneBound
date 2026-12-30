// Runebound Bard: a song that pricks whoever hits you.
export default {
  id: "song_of_thorns",
  type: "spell",
  cls: "bard",
  only: "instrument",
  shapes: ["song"], does: ["radius"],   // which runes work on it (engine/runes.js)
  element: "nature",
  name: "Song of Thorns",
  description: "Starts a song that keeps playing: whatever hits you or a party member near you pricks itself on thorns you can hear. Use it again to stop the song.",
  level: 21,
  cost: 0,
  song: {
    start: 10, drain: 3,
    pulse(ctx, allies, mobs, solo) {
      for (const p of allies) ctx.thorns(p, 30, ({ by }, c) => { c.with({ chained: true }).apply(by, { damage: 2 + 2 * (ctx.mod?.songUp ?? 0) }, ctx.v.sub(by.location, p.location), "nature"); ctx.burst(ctx.v.up(by.location, 1), "nature", { count: 10, speed: 3, size: 0.14, shape: "chip" }); ctx.sound("block.sweet_berry_bush.hurt", by.location, { volume: 1, pitch: 1.1 }); });
      for (const p of allies) for (let k = 0; k < 5; k++) { const a = k * 1.257 + (ctx.now % 40) * 0.05; ctx.glow(ctx.v.add(p.location, { x: Math.cos(a) * 0.8, y: 0.5 + (k % 2) * 0.5, z: Math.sin(a) * 0.8 }), "nature", { size: 0.17, life: 0.9, shape: "chip" }); }
    },
  },
  icon: { art16: true, glyph: [], colors: ["#55a036", "#63352c"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:cactus"],
  stats: [{ icon: "damage", value: "1 heart", caption: "each hit" }, { icon: "area", value: "8 blocks", caption: "area" }],
  tools: {
    instrument: {
      text: "Starting it costs 10 Inspiration, then it uses 3 Inspiration a second. Each time something hits you or a party member within 8 blocks, it takes 1 heart, archers too. On Hit a mob, it plays until your Inspiration runs out.",
      cast(ctx) {
        if (ctx.song("song_of_thorns") === "playing") return undefined;
        ctx.sound("note.bit", ctx.player.location, { volume: 0.6, pitch: 0.7 });
        ctx.later(3, () => ctx.sound("note.bit", ctx.player.location, { volume: 0.6, pitch: 0.95 }));
        return { point: ctx.v.up(ctx.player.location, 1) };
      },
    },
  },
};
