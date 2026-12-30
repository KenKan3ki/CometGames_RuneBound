// Cleric rune. How a rune file works: engine/runes.js.
export default {
  id: "exorcism",
  type: "rune",
  kind: "modifier",
  name: "Exorcism",
  description: "Undead it leaves under 25% health die at once. Bosses don't.",
  cls: "cleric",
  fits: ["strike", "shot", "area"], needs: ["damage"],
  costShare: 0.4,
  spark: [1.0, 0.89, 0.48],
  icon: { glyph: ["...cc...", "...cc...", ".cccccc.", ".cccccc.", "...cc...", "...cc...", "..bccb..", ".b.bb.b."], colors: ["#9a5a10", "#e09a24", "#ffe27a", "#fffbe0"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:candle"],
  onDamage(ctx, mob) {
    if (!mob.isValid || mob.typeId === "minecraft:wither" || !ctx.isUndead(mob)) return;
    const h = mob.getComponent("minecraft:health");
    if (!h || h.currentValue <= 0 || h.currentValue / (h.effectiveMax || 20) >= 0.25) return;
    ctx.slay(mob);
    ctx.rise(mob.location, "holy", { count: 24, radius: 0.5, size: 0.14, life: 1 });
    ctx.notify("§eExorcised!", 25);
  },
};
