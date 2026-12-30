// Runebound seal, always on while you hold the weapon. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "giantslayer",
  type: "seal",
  goesOn: "weapon",
  name: "Giantslayer",
  description: "Put it on your class weapon. Mobs with more than 40 hearts take 20% more damage from you.",
  icon: { glyph: ["###..###", ".######.", "..####..", ".##++##.", ".##++##.", "..####..", "........", ".######."], colors: ["#8f9a3c", "#fff6d0"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:saddle"],
  details: ["Your weapon, arrows and skills all count.", "It looks at their full health, not at what they have left. So iron golems, ravagers and bosses, and not a zombie at any level."],
  extraDamage(ctx, mob, hit) { return hit.max > 80 ? hit.damage * 0.2 : 0; },
};
