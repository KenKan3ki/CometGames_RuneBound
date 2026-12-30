// Runebound seal, always on while you hold the weapon. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "first_blood",
  type: "seal",
  goesOn: "weapon",
  name: "First Blood",
  description: "Put it on your class weapon. Your first hit on a mob at full health deals 3 more hearts.",
  icon: { glyph: [".##..##.", "###.####", "###..###", "####.###", "###.####", ".##..##.", "..##.#..", "...##..."], colors: ["#a81e2c", "#ffeae4"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:redstone"],
  details: ["Your weapon, arrows and skills all count."],
  extraDamage(ctx, mob, hit) {
    if (hit.hp < hit.max - 0.01) return 0;
    ctx.burst(ctx.v.up(mob.location, 1.1), "fire", { count: 12, speed: 3, size: 0.13, life: 0.5, color: [0.8, 0.08, 0.1] });
    return 6;   // health points: 2 = 1 heart
  },
};
