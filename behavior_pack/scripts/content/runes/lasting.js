// General rune. How a rune file works: engine/runes.js.
export default {
  id: "lasting",
  type: "rune",
  kind: "modifier",
  name: "Lasting",
  description: "A minion has 50% more health. A risen lasts 90 seconds, not 60.",
  fits: ["summon"], needs: ["minion"],
  costShare: 0.4,
  spark: [0.87, 0.65, 0.36],
  icon: { glyph: ["cccccccc", ".bddddb.", "..bccb..", "...cc...", "...cb...", "..b.cb..", ".bccccb.", "cccccccc"], colors: ["#5a3414", "#a5682c", "#dfa75c", "#ffeac4"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:leather"],
  modify(cast) { cast.mod.lasting = true; },
};
