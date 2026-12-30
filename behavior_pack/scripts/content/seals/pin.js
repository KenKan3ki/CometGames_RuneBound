// Runebound seal, always on while you hold the weapon. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "pin",
  type: "seal",
  goesOn: "weapon",
  name: "Pin",
  description: "Put it on your class weapon. Mobs that are slowed, held in place or frozen take 25% more damage from you.",
  icon: { glyph: ["..++++..", "..++++..", "...++...", "..++++..", ".++++++.", "...##...", "...##...", "...#...."], colors: ["#747e92", "#f6faff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:tripwire_hook"],
  details: ["Your weapon, arrows and skills all count.", "Goes well with a Frost or Bramble Seal."],
  extraDamage(ctx, mob, hit) { return ctx.slowed(mob) || ctx.isFrozen(mob) ? hit.damage * 0.25 : 0; },
};
