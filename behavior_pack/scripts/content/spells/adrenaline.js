// Runebound Fighter: a kill gives you an action back.
export default {
  id: "adrenaline",
  type: "spell",
  cls: "fighter",
  only: "sword",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  name: "Adrenaline",
  description: "A kill gets your blood going: you get an action back and run faster. Made for armor, on Kill a mob. On a weapon, use it right after a kill.",
  level: 16,
  cost: 0,
  canCast: (ctx) => (ctx.freshKill() ? undefined : "No fresh kill"),
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#ffd64f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:sugar", "minecraft:redstone"],
  stats: [{ icon: "mana", value: "1 action", caption: "back" }, { icon: "time", value: "3 sec", caption: "speed" }, { icon: "time", value: "5 sec", caption: "after a kill" }],
  tools: {
    sword: {
      text: "Gives back 1 action and Speed I for 3 seconds. On another trigger it needs a mob you killed in the last 5 seconds, and it works once for each kill.",
      cast(ctx) {
        const { v } = ctx;
        if (!ctx.freshKill()) return undefined;
        ctx.useKill(); ctx.gain(1);
        ctx.effect(ctx.player, "speed", 60, 0);
        ctx.wave(v.up(ctx.player.location, 1), "gold", { radius: 0.3, count: 16, speed: 3, size: 0.15, life: 0.35 });
        for (let t = 0; t < ctx.lasts(60); t += 5) ctx.later(t + 1, () => ctx.glow(v.up(ctx.player.location, 0.2), "gold", { size: 0.16, life: 0.4 }));
        ctx.sound("note.bd", ctx.player.location, { volume: 1, pitch: 1.1 }); ctx.later(4, () => ctx.sound("note.bd", ctx.player.location, { volume: 1, pitch: 1.4 }));
        ctx.notify("§6+1 action", 30);
        return { point: v.up(ctx.player.location, 1) };
      },
    },
  },
};
