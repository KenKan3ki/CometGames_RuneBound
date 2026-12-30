// Runebound Cleric: a few words for the dead.
export default {
  id: "last_rites",
  type: "spell",
  cls: "cleric",
  only: "sceptre",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["heal"], noRunes: ["steady"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Last Rites",
  description: "Say a few words for the dead, and your Faith grows. Made for armor, on Kill a mob. On a weapon, use it right after a kill.",
  level: 16,
  cost: 0,
  canCast: (ctx) => (ctx.freshKill() ? undefined : "No fresh kill"),
  icon: { art16: true, glyph: [], colors: ["#e6a817", "#7c7f8a"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:gold_nugget", "minecraft:bone"],
  stats: [{ icon: "mana", value: "5 faith", caption: "back" }, { icon: "heal", value: "0.5 heart", caption: "undead" }, { icon: "time", value: "5 sec", caption: "after a kill" }],
  tools: {
    sceptre: {
      text: "Gives you 5 Faith. If the mob was undead, it also heals you half a heart. On another trigger it needs a mob you killed in the last 5 seconds, and it works once for each kill.",
      cast(ctx) {
        const { v } = ctx, kill = ctx.freshKill();
        if (!kill) return undefined;
        ctx.useKill(); ctx.gain(5);
        if (kill.undead) ctx.heal(ctx.player, 1);
        ctx.rise(kill.loc, "gold", { count: 20, radius: 0.5, size: 0.15, life: 1.4 });
        ctx.streak(v.up(kill.loc, 0.2), v.up(kill.loc, 3.2), "holy", { step: 0.25, size: 0.14, life: 0.7 });
        ctx.sound("note.bell", kill.loc, { volume: 0.7, pitch: 0.9 });
        ctx.notify(kill.undead ? "§e+5 faith, §chalf a heart" : "§e+5 faith", 30);
        return { point: v.up(kill.loc, 0.6) };
      },
    },
  },
};
