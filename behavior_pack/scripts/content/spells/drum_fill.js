// Runebound Bard: a hit that speeds your party up.
export default {
  id: "drum_fill",
  type: "spell",
  kind: "strike",
  cls: "bard",
  only: "instrument",
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  name: "Drum Fill",
  description: "Your hits beat out a fill, and everyone's feet pick up the pace.",
  level: 9,
  charge: 6,
  icon: { art16: true, glyph: [], colors: ["#c0392b", "#f0e0b0"] },   // art_scripts/scroll_redesign/pictures
  recipe: ["minecraft:paper", "minecraft:leather", "minecraft:stick"],
  stats: [{ icon: "time", value: "4 sec", caption: "speed" }, { icon: "area", value: "8 blocks", caption: "your party" }],
  tools: {
    instrument: {
      text: "You and your party within 8 blocks get Speed I for 4 seconds.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location;
        for (const p of ctx.playersNear(me, 8)) {
          ctx.effect(p, "speed", 80, 0);
          ctx.wave(v.up(p.location, 0.2), "wind", { radius: 0.5, count: 14, speed: 1.5, size: 0.13, life: 0.5 });
        }
        [0, 2, 4, 5, 6].forEach((t, k) => ctx.later(t, () => ctx.sound(k === 4 ? "note.bd" : "note.snare", ctx.player.location, { volume: 0.8, pitch: 1.4 - k * 0.15 })));
        return { point: v.up(me, 1) };
      },
    },
  },
};
