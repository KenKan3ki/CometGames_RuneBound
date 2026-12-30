// Runebound seal, always on while you wear it. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "purity",
  type: "seal",
  goesOn: "armor",
  name: "Purity",
  description: "Put it on a piece of armor. Poison, Wither and Weakness on you last half as long.",
  icon: { glyph: ["..####..", ".#....#.", "########", "########", "########", "########", ".######.", "..####.."], colors: ["#8cc4e6", "#ffffff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:milk_bucket"],
  details: ["On two pieces it still counts once."],
  onEffect(ev) { if (/(poison|wither|weakness)$/i.test(ev.effectType) && ev.duration > 1) ev.duration = Math.ceil(ev.duration / 2); },
};
