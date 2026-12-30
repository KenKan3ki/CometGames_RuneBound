// Runebound seal, always on while you hold the weapon. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "spillover",
  type: "seal",
  goesOn: "weapon",
  name: "Spillover",
  description: "Put it on your class weapon. While your class bar is full, your hits deal 15% more damage.",
  icon: { glyph: [".++.++..", "+++++++.", "++#++#+#", "#+###+#.", "#####+#.", "#######.", "########", ".#####.."], colors: ["#7e4a1e", "#fff2d6"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:honey_bottle"],
  details: ["A skill counts if your bar was full when you cast it. In Frenzy your bar counts as full."],
  onCast(ctx) { const { have, max } = ctx.resource(); ctx.state().spill = have + (ctx.paid ?? 0) >= max - 0.01 ? ctx.now + 60 : 0; },
  extraDamage(ctx, mob, hit) {
    const { have, max } = ctx.resource();
    return ctx.frenzied || (max > 0 && have >= max - 0.01) || (ctx.trigger && (ctx.state().spill ?? 0) >= ctx.now) ? hit.damage * 0.15 : 0;
  },
};
