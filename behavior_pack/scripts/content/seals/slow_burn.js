// Runebound seal, always on while you hold the weapon. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "slow_burn",
  type: "seal",
  goesOn: "weapon",
  name: "Slow Burn",
  description: "Put it on your class weapon. The imbue seal on the same weapon lasts 5 seconds longer.",
  icon: { glyph: ["...++...", "..+##+..", "..+##+..", "...#....", "..####..", "..####..", "..####..", ".######."], colors: ["#3a3436", "#efe4d0"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:coal_block"],
  details: ["25 seconds in place of 20, and kills can bring it to 35. It does nothing without an imbue seal."],
  imbueTicks: 100,
};
