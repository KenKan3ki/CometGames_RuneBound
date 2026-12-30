// General rune. How a rune file works: engine/runes.js.
export default {
  id: "empower",
  type: "rune",
  kind: "modifier",
  name: "Empower",
  description: "The skill hits or heals 50% harder. A minion hits 50% harder and locks 50% more mana.",
  fits: ["strike", "shot", "area", "aid", "summon"], needs: ["damage", "heal", "minion"],
  costShare: 0.5,
  spark: [1.0, 0.89, 0.48],
  icon: { glyph: ["...bb...", "...cc...", "..bccb..", "bccddccb", "bccddccb", "..bccb..", "...cc...", "...bb..."], colors: ["#2456a6", "#4f93e6", "#ffe27a", "#fffbe0"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:redstone"],
  modify(cast) {
    if (cast.spell.does.includes("minion")) { cast.mod.minionDmg = (cast.mod.minionDmg ?? 1) * 1.5; cast.mod.boundMult = (cast.mod.boundMult ?? 1) * 1.5; }
    cast.power *= 1.5;
    if (cast.spell.does.includes("heal")) cast.mod.healMult = (cast.mod.healMult ?? 1) * 1.5;
  },
};
