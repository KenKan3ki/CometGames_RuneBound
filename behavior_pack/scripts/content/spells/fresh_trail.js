// Runebound Rogue: a kill gives you your breath back.
export default {
  id: "fresh_trail",
  type: "spell",
  cls: "rogue",
  only: "dagger",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: [], noRunes: ["quicken"],   // which runes work on it (engine/runes.js)
  name: "Fresh Trail",
  description: "One down, on to the next: a kill gives you Energy back. Made for armor, on Kill a mob. On a weapon, use it right after a kill.",
  level: 18,
  cost: 0,
  canCast: (ctx) => (ctx.freshKill() ? undefined : "No fresh kill"),
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#3f434b"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:sugar", "minecraft:leather"],
  stats: [{ icon: "mana", value: "15 energy", caption: "back" }, { icon: "time", value: "5 sec", caption: "after a kill" }],
  tools: {
    dagger: {
      text: "Gives back 15 Energy. On another trigger it needs a mob you killed in the last 5 seconds, and it works once for each kill.",
      cast(ctx) {
        const { v } = ctx, kill = ctx.freshKill();
        if (!kill) return undefined;
        ctx.useKill(); ctx.gain(15);
        const from = v.up(kill.loc, 0.15), d = v.sub(v.up(ctx.player.location, 0.15), from), side = v.rotY(v.len(d) > 0.3 ? v.flat(d) : ctx.flatDir, 90);
        for (let k = 0; k < 6; k++) ctx.later(k, () => ctx.glow(v.add(v.add(from, v.scale(d, (k + 1) / 6)), v.scale(side, k % 2 ? 0.2 : -0.2)), "gold", { size: 0.2, life: 0.8, color: [0.85, 0.1, 0.1] }));   // footprints toward you
        ctx.later(6, () => ctx.rise(ctx.player.location, "gold", { count: 10, radius: 0.5, size: 0.13, life: 0.6 }));
        ctx.sound("random.orb", ctx.player.location, { volume: 0.6, pitch: 1.6 });
        ctx.notify("§e+15 energy", 30);
        return { point: v.up(ctx.player.location, 1) };
      },
    },
  },
};
