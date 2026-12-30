// Mage rune. How a rune file works: engine/runes.js.
export default {
  id: "attune",
  type: "rune",
  kind: "modifier",
  name: "Attune",
  description: "Your next spell costs 40% less if you cast it within 3 seconds and its element is different.",
  cls: "mage",
  fits: ["strike", "shot", "area"],
  costShare: 0.2,
  spark: [0.71, 0.93, 1.0],
  icon: { glyph: ["..cc....", ".cddc...", "ccdccb..", ".ccccbb.", "..ccbccb", "...bbccb", "....bccb", ".....bb."], colors: ["#2a76ae", "#5fb8e8", "#b5ecff", "#ffffff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:ender_pearl"],
  onCast(ctx) {
    ctx.state().attune = { el: ctx.mod.element ?? ctx.spell.element, until: ctx.now + 60 };
    ctx.notify("§bAttuned: §7another element costs 40% less", 40);
  },
};
