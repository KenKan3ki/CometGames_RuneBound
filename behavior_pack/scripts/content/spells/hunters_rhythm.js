// Runebound Ranger: a kill gives you your calm back.
export default {
  id: "hunters_rhythm",
  type: "spell",
  cls: "ranger",
  only: "bow",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: [], noRunes: ["quicken"],   // which runes work on it (engine/runes.js)
  name: "Hunter's Rhythm",
  description: "Breathe out after a kill and get some Focus back for the next shot. Made for armor, on Kill a mob. On a bow, use it right after a kill.",
  level: 18,
  cost: 0,
  canCast: (ctx) => (ctx.freshKill() ? undefined : "No fresh kill"),
  icon: { art16: true, glyph: [], colors: ["#55a036", "#b4e470"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:arrow", "minecraft:leather"],
  stats: [{ icon: "mana", value: "10 focus", caption: "back" }, { icon: "time", value: "5 sec", caption: "after a kill" }],
  tools: {
    bow: {
      text: "Gives back 10 Focus. On another trigger it needs a mob you killed in the last 5 seconds, and it works once for each kill.",
      cast(ctx) {
        const { v } = ctx;
        if (!ctx.freshKill()) return undefined;
        ctx.useKill(); ctx.gain(10);
        for (let k = 0; k < 3; k++) ctx.later(k * 4 + 1, () => { ctx.wave(v.up(ctx.player.location, 1.2), "nature", { radius: 1.1 - k * 0.35, count: 16, speed: 0.1, size: 0.14, life: 0.4 }); ctx.sound("note.flute", ctx.player.location, { volume: 0.5, pitch: [0.8, 1, 1.2][k] }); });
        ctx.notify("§a+10 focus", 30);
        return { point: v.up(ctx.player.location, 1) };
      },
    },
  },
};
