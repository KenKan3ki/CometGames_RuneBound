// General rune. How a rune file works: engine/runes.js.
export default {
  id: "quicken",
  type: "rune",
  kind: "modifier",
  name: "Quicken",
  description: "The skill costs half as much and is 25% weaker.",
  details: ["A skill with no damage or healing lasts and reaches 25% less instead. A Fighter's actions come back twice as fast."],
  fits: ["strike", "shot", "area", "move", "aid"],
  priceMult: 0.5,
  spark: [0.82, 0.94, 0.31],
  icon: { glyph: ["...bccc.", "..bccb..", ".bccb...", "bccddcc.", "...bccb.", "..bccb..", ".bccb...", "bcb....."], colors: ["#4f7a08", "#8fc21c", "#d2f04e", "#fbffd6"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:sugar"],
  modify(cast) {
    const does = cast.spell.does ?? [];
    cast.power *= 0.75;
    if (does.includes("heal")) cast.mod.healMult = (cast.mod.healMult ?? 1) * 0.75;
    if (!does.includes("heal") && !does.includes("damage")) {
      cast.mod.lastMult = (cast.mod.lastMult ?? 1) * 0.75;
      cast.mod.rangeMult = (cast.mod.rangeMult ?? 1) * 0.75;
    }
  },
};
