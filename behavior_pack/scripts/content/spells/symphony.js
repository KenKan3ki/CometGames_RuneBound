// Runebound Bard: all of it, all at once.
export default {
  id: "symphony",
  type: "spell",
  kind: "active",
  cls: "bard",
  only: "instrument",
  shapes: ["aid"], does: ["lasts"], noRunes: ["twin"],   // which runes work on it (engine/runes.js)
  name: "Symphony",
  description: "Every song on your instrument plays at the same time, as if a whole orchestra stood behind you. For as long as it lasts, none of them costs you anything.",
  level: 50,
  cost: 66,
  canCast: (ctx) => (!ctx.songsHere().length ? (ctx.pressed ? "Put a song on your instrument first" : "~no songs") : ctx.pressed || !ctx.running("symphony") ? undefined : "~still playing"),
  icon: { art16: true, glyph: [], colors: ["#ffd64f", "#b23c94"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:note_block", "minecraft:amethyst_shard", "minecraft:gold_ingot"],
  stats: [{ icon: "time", value: "15 sec", caption: "lasts" }, { icon: "mana", value: "all", caption: "songs" }],
  tools: {
    instrument: {
      text: "For 15 seconds, all the songs you have on your instrument play together, on any trigger, and the ones you're already playing. They use no Inspiration in that time. Put more songs on your instrument to make it stronger.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, end = ctx.lasts(300), songs = ctx.songsHere(), notes = ["gold", "arcane", "fire", "nature", "frost"];
        ctx.symphony(songs, end);
        ctx.during("symphony", end, 5, (k) => { for (let j = 0; j < 5; j++) { const a = k * 0.3 + j * 1.257, c = v.add(p.location, { x: Math.cos(a) * 1.4, y: 1.3 + Math.sin(k * 0.4 + j) * 0.5, z: Math.sin(a) * 1.4 }); ctx.glow(c, notes[j], { size: 0.27, life: 0.32 }); ctx.glow(v.up(c, 0.24), notes[j], { size: 0.12, life: 0.32 }); ctx.glow(v.up(c, 0.4), notes[j], { size: 0.12, life: 0.32 }); } });   // five notes, five colours
        ["note.harp", "note.bell", "note.flute", "note.chime", "note.trumpet", "note.harp"].forEach((id, k) => ctx.later(k * 3, () => ctx.sound(id, p.location, { volume: 0.8, pitch: [0.75, 0.94, 1.12, 1.25, 1.5, 1.87][k] })));
        for (let k = 0; k < 3; k++) ctx.later(k * 5, () => ctx.wave(v.up(p.location, 0.3 + k * 0.6), notes[k], { radius: 0.5, count: 36, speed: 8, size: 0.2, life: 0.55 }));
        ctx.notify(`§6♪ Symphony: ${songs.length} song${songs.length > 1 ? "s" : ""} at once`, 45);
        return { point: v.up(p.location, 1) };
      },
    },
  },
};
