// Runebound Barbarian: a kill gives you some health back.
export default {
  id: "blood_taste",
  type: "spell",
  cls: "barbarian",
  only: "axe",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["heal"], noRunes: ["steady"],   // which runes work on it (engine/runes.js)
  name: "Blood Taste",
  description: "A kill gives you health back. Made for armor, on Kill a mob. On a weapon, use it right after a kill.",
  level: 5,
  cost: 5,
  canCast: (ctx) => (ctx.freshKill() ? undefined : "No fresh kill to feed on"),
  icon: { art16: true, glyph: [], colors: ["#8e1a1a", "#d4372f"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:redstone", "minecraft:beef"],
  stats: [{ icon: "heal", value: "1 heart", caption: "healing" }, { icon: "time", value: "5 sec", caption: "after a kill" }],
  tools: {
    axe: {
      text: "Heals you for 1 heart when you kill a mob. On another trigger it needs a mob you killed in the last 5 seconds, and it works once for each kill.",
      cast(ctx) {
        const { v } = ctx, kill = ctx.freshKill();
        if (!kill) return undefined;
        ctx.useKill();
        const me = v.up(ctx.player.location, 1), from = v.up(kill.loc, 0.6), red = [0.85, 0.08, 0.1];
        for (let k = 0; k < 6; k++) ctx.later(k, () => ctx.glow(v.add(from, v.scale(v.sub(v.up(ctx.player.location, 1), from), k / 5)), "gold", { size: 0.2, life: 0.35, color: red, shape: "drop" }));
        ctx.later(5, () => {
          ctx.heal(ctx.player, 2);
          ctx.rise(ctx.player.location, "gold", { count: 12, radius: 0.5, size: 0.13, life: 0.8, color: red });
        });
        ctx.sound("mob.ravager.bite", me, { volume: 0.5, pitch: 1.3 });
        return { point: me };
      },
    },
  },
};
