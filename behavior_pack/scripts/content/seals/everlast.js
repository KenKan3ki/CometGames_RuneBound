// Runebound seal, always on while you wear or hold it. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "everlast",
  type: "seal",
  name: "Everlast",
  description: "Put it on a class weapon or a piece of armor. The item it's on wears out half as fast.",
  icon: { glyph: ["........", ".##..##.", "#..##..#", "#..##..#", "#..##..#", ".##..##.", "........", "........"], colors: ["#452e76", "#dcc0ff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:obsidian"],
  details: ["Each item needs its own.", "Works together with Unbreaking and Mending."],
  wearMult: 0.5,
};
