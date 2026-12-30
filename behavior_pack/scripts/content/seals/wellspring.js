// Runebound seal, always on while you hold the weapon. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "wellspring",
  type: "seal",
  goesOn: "weapon",
  name: "Wellspring",
  description: "Put it on your class weapon. The imbue seal on the same weapon refills 50% faster.",
  icon: { glyph: [".######.", "########", ".#.#..#.", ".#.#..#.", ".#.#..#.", "########", "#++++++#", "########"], colors: ["#2a8fa8", "#e4fbff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:heart_of_the_sea"],
  details: ["40 seconds in place of 60. It does nothing without an imbue seal."],
  refillMult: 1.5,
};
