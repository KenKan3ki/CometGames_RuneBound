// Runebound Bard: a small note that carries you down, and up again.
export default {
  id: "grace_note",
  type: "spell",
  cls: "bard",
  only: "instrument",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["heal", "lasts"], noRunes: ["overflow"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Grace Note",
  description: "A small, light note carries you down, and up again: after the fall you jump much higher. Made for armor, on Land.",
  level: 12,
  cost: 5,
  icon: { art16: true, glyph: [], colors: ["#b23c94", "#eef1f3"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:feather", "minecraft:feather"],
  stats: [{ icon: "heal", value: "all", caption: "of the fall" }, { icon: "time", value: "4 sec", caption: "high jumps" }, { icon: "time", value: "10 sec", caption: "it waits" }],
  tools: {
    instrument: {
      text: "Heals back what the fall cost you and gives Jump Boost II for 4 seconds. On a weapon, you get the jumps at once, and your next fall within 10 seconds is healed back.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location;
        ctx.softLanding();
        ctx.effect(ctx.player, "jump_boost", 80, 1);
        for (let k = 0; k < 4; k++) ctx.later(k * 2 + 1, () => ctx.wave(v.up(ctx.player.location, 0.2 + k * 0.45), "wind", { radius: 0.8 - k * 0.12, count: 14, speed: 0.3, size: 0.14, life: 0.5 }));
        ctx.rise(me, "arcane", { count: 10, radius: 0.7, size: 0.14, life: 1 });
        [0, 3].forEach((t, k) => ctx.later(t + 1, () => ctx.sound("note.flute", ctx.player.location, { volume: 0.8, pitch: 1.2 + k * 0.4 })));
        return { point: v.up(me, 1) };
      },
    },
  },
};
