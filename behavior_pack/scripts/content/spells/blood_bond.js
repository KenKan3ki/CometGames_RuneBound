// Runebound Summoner: your kills feed your minions.
export default {
  id: "blood_bond",
  type: "spell",
  cls: "summoner",
  only: "staff",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["heal"], noRunes: ["quicken", "pact", "steady"],   // which runes work on it (engine/runes.js)
  element: "nature",
  name: "Blood Bond",
  description: "When you kill a mob, the minion that needs it most gets health back. Made for armor, on Kill a mob. On a weapon, use it right after a kill.",
  level: 9,
  cost: 0,
  canCast: (ctx) => (!ctx.hurtMinion() ? "None of your minions is hurt" : ctx.freshKill() ? undefined : "No fresh kill"),
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#2aaab4"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:redstone", "minecraft:slime_ball"],
  stats: [{ icon: "heal", value: "2 hearts", caption: "healing" }, { icon: "time", value: "5 sec", caption: "after a kill" }],
  tools: {
    staff: {
      text: "Your most hurt minion heals 2 hearts. On another trigger it needs a mob you killed in the last 5 seconds, and it works once for each kill.",
      cast(ctx) {
        const { v } = ctx, kill = ctx.freshKill(), m = ctx.hurtMinion();
        if (!kill || !m) return undefined;
        ctx.useKill();
        const from = v.up(kill.loc, 0.6), red = [0.9, 0.15, 0.2];
        ctx.streak(from, v.up(m.entity.location, 0.6), "nature", { step: 0.35, size: 0.14, color: red });
        ctx.heal(m.entity, 4);
        ctx.rise(m.entity.location, "nature", { count: 14, radius: 0.5, size: 0.14, life: 0.9, color: red });
        ctx.sound("random.orb", m.entity.location, { volume: 0.7, pitch: 0.8 });
        return { point: from };
      },
    },
  },
};
