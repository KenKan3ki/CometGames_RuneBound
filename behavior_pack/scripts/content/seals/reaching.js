// Runebound seal, always on while you hold the weapon. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "reaching",
  type: "seal",
  goesOn: "weapon",
  name: "Reaching",
  description: "Put it on your class weapon. Your skills reach 15% farther.",
  icon: { glyph: ["...#####", ".....###", "....####", "...###.#", "..###..#", ".###....", "###.....", ".#......"], colors: ["#3a6ea8", "#ffe0a0"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:spyglass"],
  details: ["It works on the skills that a Far Reach rune works on, and adds to that rune."],
  reachMult: 1.15,
};
