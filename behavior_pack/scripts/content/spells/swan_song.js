// Runebound Bard: the last song is the loudest.
export default {
  id: "swan_song",
  type: "spell",
  cls: "bard",
  only: "instrument",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["heal", "radius"],   // which runes work on it (engine/runes.js)
  name: "Swan Song",
  description: "One last note, so strong that everything else goes quiet. Made for armor, on Low health.",
  level: 27,
  cost: 40,
  canCast: (ctx) => (ctx.inTrouble ? undefined : "~you're fine"),
  icon: { art16: true, glyph: [], colors: ["#eef1f3", "#ffd64f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:feather", "minecraft:gold_nugget"],
  stats: [{ icon: "heal", value: "3 hearts", caption: "all near" }, { icon: "area", value: "8 blocks", caption: "area" }],
  tools: {
    instrument: {
      text: "Your songs stop, and you and your party within 8 blocks heal 3 hearts. Set off by a hit or a kill, it waits until you're under half health.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location, side = v.rotY(ctx.flatDir, 90), songs = ctx.state().songs;
        if (songs) songs.length = 0;
        [1.5, 1.25, 1, 0.75].forEach((pitch, k) => ctx.later(k * 4, () => ctx.sound("note.harp", ctx.player.location, { volume: 1, pitch })));
        for (let t = 0; t < 20; t += 4) ctx.later(t + 1, () => { const c = v.up(ctx.player.location, 1.2), up = t / 20; for (const s of [-1, 1]) for (let k = 1; k <= 7; k++) ctx.glow(v.add(v.add(c, v.scale(side, s * k * 0.27)), { x: 0, y: Math.sin(k / 7 * Math.PI) * 0.5 + up * k * 0.16, z: 0 }), "holy", { size: 0.3 - k * 0.022, life: 0.32 }); });   // two white wings opening
        for (const p of ctx.playersNear(me, ctx.area(8))) { ctx.heal(p, 6); ctx.rise(p.location, "holy", { count: 18, radius: 0.7, size: 0.16, life: 1.1 }); }
        ctx.wave(v.up(me, 0.2), "gold", { radius: 0.5, count: 36, speed: 8, size: 0.2, life: 0.6 });
        return { point: v.up(me, 1) };
      },
    },
  },
};
