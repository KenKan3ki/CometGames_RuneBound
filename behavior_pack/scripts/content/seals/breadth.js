// Runebound seal, always on while you hold the weapon. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "breadth",
  type: "seal",
  goesOn: "weapon",
  name: "Breadth",
  description: "Put it on your class weapon. The areas of your skills are 15% bigger.",
  icon: { glyph: ["###..###", "##....##", "#.#..#.#", "...++...", "...++...", "#.#..#.#", "##....##", "###..###"], colors: ["#4a9a4a", "#f4ffe0"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:bowl"],
  details: ["It works on the skills that a Widen rune works on, and adds to that rune."],
  areaMult: 1.15,
};
