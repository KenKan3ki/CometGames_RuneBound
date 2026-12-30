// Runebound Bard: hit on the beat, and it hurts more.
export default {
  id: "metronome",
  type: "spell",
  kind: "active",
  cls: "bard",
  only: "instrument",
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  subText: ["lasts half as long", "makes your swings add half as much"],
  element: "arcane",
  name: "Metronome",
  description: "A drum beats once a second. Hit a mob right on the beat, with a skill or a swing, and it hurts more. Listen for it and watch the ring.",
  level: 16,
  cost: 15,
  canCast: (ctx) => (ctx.pressed || !ctx.beating() ? undefined : "~still ticking"),
  icon: { art16: true, glyph: [], colors: ["#94612f", "#ffd64f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:clock"],
  stats: [{ icon: "time", value: "10 sec", caption: "lasts" }, { icon: "damage", value: "+50%", caption: "skills" }, { icon: "damage", value: "1 heart", caption: "a swing" }],
  tools: {
    instrument: {
      text: "For 10 seconds a beat plays every second. A skill that hits right on the beat deals 50% more, and a swing deals 1 more heart. A bit early or late still counts.",
      cast(ctx) {
        const { v } = ctx, end = ctx.lasts(200);
        ctx.startBeat(end);
        ctx.onEachHit("beat", end + 4, (mob, c) => { if (c.onBeat()) c.apply(mob, { damage: 4 / 3 }, c.flatDir, "steel"); });   // x1.5 on the beat (api.js hurt): 1 heart
        for (let t = 20; t <= end; t += 20) {
          ctx.later(t - 10, () => ctx.wave(v.up(ctx.player.location, 0.15), "steel", { radius: 1.6, count: 14, speed: 0.02, size: 0.1, life: 0.3 }));
          ctx.later(t, () => { const at = ctx.player.location; ctx.sound("note.bd", at, { volume: 1, pitch: 1 }); ctx.sound("note.hat", at, { volume: 0.8, pitch: 1.4 }); ctx.wave(v.up(at, 0.15), "gold", { radius: 0.8, count: 22, speed: 0.6, size: 0.17, life: 0.25 }); });
        }
        ctx.sound("note.hat", ctx.player.location, { volume: 1, pitch: 0.8 });
        ctx.notify("§6♪ Hit on the beat", 40);
        return { point: v.up(ctx.player.location, 1) };
      },
    },
  },
};
