// Runebound Vanguard: a kill makes you harder to bring down.
export default {
  id: "steadfast",
  type: "spell",
  cls: "vanguard",
  only: "mace",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  name: "Steadfast",
  description: "Every mob you bring down leaves you standing firmer. Made for armor, on Kill a mob. On a weapon, use it right after a kill.",
  level: 16,
  cost: 5,
  canCast: (ctx) => (ctx.freshKill() ? undefined : "No fresh kill"),
  icon: { art16: true, glyph: [], colors: ["#e6a817", "#3a76d0"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:gold_nugget", "minecraft:iron_ingot"],
  stats: [{ icon: "heal", value: "2 hearts", caption: "shield" }, { icon: "time", value: "8 sec", caption: "lasts" }, { icon: "time", value: "5 sec", caption: "after a kill" }],
  tools: {
    mace: {
      text: "Gives you 2 extra hearts (Absorption I) for 8 seconds. On another trigger it needs a mob you killed in the last 5 seconds, and it works once for each kill.",
      cast(ctx) {
        const { v } = ctx;
        if (!ctx.freshKill()) return undefined;
        ctx.useKill();
        ctx.effect(ctx.player, "absorption", 160, 0);
        ctx.wave(v.up(ctx.player.location, 0.2), "gold", { radius: 0.9, count: 18, speed: 0.1, size: 0.15, life: 0.6 });
        ctx.rise(ctx.player.location, "gold", { count: 12, radius: 0.6, size: 0.14, life: 0.9 });
        ctx.sound("armor.equip_gold", ctx.player.location, { volume: 1, pitch: 0.8 });
        return { point: v.up(ctx.player.location, 1) };
      },
    },
  },
};
