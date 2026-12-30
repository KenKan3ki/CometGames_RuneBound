// General rune. How a rune file works: engine/runes.js.
export default {
  id: "leech",
  type: "rune",
  kind: "modifier",
  name: "Leech",
  description: "You heal for a quarter of the damage.",
  fits: ["strike", "shot", "area"], needs: ["damage"],
  costShare: 0.5,
  spark: [1.0, 0.48, 0.44],
  icon: { glyph: ["...cc...", "...cc...", "..bccb..", ".bccccb.", "bccccccb", "cdcccccc", "bdcccccb", ".bccccb."], colors: ["#7d1220", "#cc2f3c", "#ff7a70", "#ffe1d8"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:glistering_melon_slice"],
  modify(cast) { cast.mod.leech = (cast.mod.leech ?? 0) + 0.25; },
  onDamage(ctx, mob) {
    const me = ctx.v.up(ctx.player.location, 1);
    ctx.streak(ctx.v.up(mob.location, 1), me, "gold", { step: 0.6, size: 0.1, color: [0.9, 0.12, 0.2] });
  },
};
