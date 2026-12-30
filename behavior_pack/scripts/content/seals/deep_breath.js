// Runebound seal, always on while you hold the weapon. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "deep_breath",
  type: "seal",
  goesOn: "weapon",
  name: "Deep Breath",
  description: "Put it on your class weapon. Skills you hold the button for charge 25% faster.",
  icon: { glyph: ["...##...", "..#++#.#", ".#+##+##", ".+#++###", "#+#++###", ".######.", ".##..##.", "........"], colors: ["#3f9fc0", "#d2f590"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:turtle_scute"],
  details: ["For every weapon with Hold. A bow's Overdraw stays the same."],
  holdMult: 1.25,
};
