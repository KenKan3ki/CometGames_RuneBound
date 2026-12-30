// Mage rune. How a rune file works: engine/runes.js.
export default {
  id: "siphon",
  type: "rune",
  kind: "modifier",
  name: "Siphon",
  description: "Gives back half a mana for each point of damage (1 mana a heart).",
  cls: "mage",
  fits: ["strike", "shot", "area"], needs: ["damage"],
  costShare: 0.25,
  spark: [0.64, 0.85, 1.0],
  icon: { glyph: ["cccccccc", ".bcccdb.", "..bccb..", "..bccb..", "...cc...", "...cc...", "...bb...", "...cb..."], colors: ["#2456a6", "#4f93e6", "#a4d8ff", "#f2fbff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:lapis_lazuli"],
  modify(cast) { cast.mod.siphon = (cast.mod.siphon ?? 0) + 0.5; },
  onDamage(ctx, mob) { ctx.streak(ctx.v.up(mob.location, 1), ctx.v.up(ctx.player.location, 1), "arcane", { step: 0.6, size: 0.1, color: [0.35, 0.6, 1] }); },
};
