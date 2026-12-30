// Runebound seal, always on while you wear or hold it. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "ledger",
  type: "seal",
  name: "Ledger",
  description: "Put it on a class weapon or a piece of armor. You get 10% more class XP.",
  icon: { glyph: ["####.###", "########", "########", "########", "########", "######++", ".....+++", "......++"], colors: ["#3f7a4a", "#fff6dc"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:writable_book"],
  details: ["From kills, your class's job and exploring. On two pieces it still counts once."],
  xpMult: 1.1,
};
