// Runebound imbue seal: how hits, bursts, kills and the end work is in engine/imbue.js, what a seal file can say in engine/seal_hooks.js.
export default {
  id: "prism",
  type: "seal",
  goesOn: "weapon",
  imbue: "arcane",
  carries: "a new element each time",
  name: "Prism Seal",
  description: "Put it on your class weapon. Look up and right-click to use it: each of your hits carries another element: fire, frost, storm, water or wind, with what that element's own seal does.",
  icon: { glyph: ["..####..", "##.##.##", "###..###", "##.##.##", "...##...", ".##..##.", "###..###", ".##..##."], colors: ["#4c5262", "#ffffff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:prismarine_crystals"],
  details: ["Never the same one twice in a row, so it keeps setting off reactions.", "The 4th hit bursts with the element it has at that moment."],
  mix: ["fire_seal", "frost_seal", "storm_seal", "water_seal", "wind_seal"],
};
