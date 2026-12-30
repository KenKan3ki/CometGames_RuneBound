// Vanguard rune. How a rune file works: engine/runes.js.
export default {
  id: "grounded",
  type: "rune",
  kind: "modifier",
  name: "Grounded",
  description: "You get Resistance II for 2 seconds as you use it.",
  cls: "vanguard",
  fits: ["strike", "area", "move"],
  costShare: 0.25,
  spark: [0.87, 0.65, 0.36],
  icon: { glyph: [".bccccb.", "cddccccc", "cdcccccb", "ccccccbb", "bcccccb.", ".bccbb..", "bbbbbbbb", "aaaaaaaa"], colors: ["#5a3414", "#a5682c", "#dfa75c", "#ffeac4"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:iron_ingot"],
  onCast(ctx) {
    ctx.effect(ctx.player, "resistance", 40, 1);
    ctx.wave(ctx.v.up(ctx.player.location, 0.1), "earth", { radius: 0.8, count: 20, speed: 0.6, size: 0.14, life: 0.5 });
  },
};
