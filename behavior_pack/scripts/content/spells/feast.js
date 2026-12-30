// Runebound Necromancer: a kill feeds you and your risen.
export default {
  id: "feast",
  type: "spell",
  cls: "necromancer",
  only: "scythe",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["heal"], noRunes: ["steady"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Feast",
  description: "A fresh kill feeds you and all your risen. Made for armor, on Kill a mob. On a weapon, use it right after a kill.",
  level: 11,
  cost: 0,
  canCast: (ctx) => (ctx.freshKill() ? undefined : "No fresh kill to feed on"),
  icon: { art16: true, glyph: [], colors: ["#8e1a1a", "#d8d0b0"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:rotten_flesh", "minecraft:beef"],
  stats: [{ icon: "heal", value: "0.5 heart", caption: "healing" }, { icon: "time", value: "5 sec", caption: "after a kill" }],
  tools: {
    scythe: {
      text: "You and each of your risen heal half a heart. On another trigger it needs a mob you killed in the last 5 seconds, and it works once for each kill.",
      cast(ctx) {
        const { v } = ctx, kill = ctx.freshKill();
        if (!kill) return undefined;
        ctx.useKill();
        const from = v.up(kill.loc, 0.4), red = [0.8, 0.08, 0.12];
        for (const e of [ctx.player, ...ctx.risen().map((m) => m.entity)]) {
          ctx.heal(e, 1);
          ctx.streak(from, v.up(e.location, 0.9), "shadow", { step: 0.4, size: 0.13, color: red });
          ctx.rise(e.location, "shadow", { count: 8, radius: 0.4, size: 0.13, life: 0.7, color: red });
        }
        ctx.sound("random.burp", ctx.player.location, { volume: 0.5, pitch: 0.7 });
        ctx.sound("mob.zombie.step", from, { volume: 0.6, pitch: 0.7 });
        return { point: from };
      },
    },
  },
};
