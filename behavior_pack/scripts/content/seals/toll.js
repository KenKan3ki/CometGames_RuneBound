// Runebound seal, always on while you hold the weapon. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "toll",
  type: "seal",
  goesOn: "weapon",
  name: "Toll",
  description: "Put it on your class weapon. Each kill heals 1 heart.",
  icon: { glyph: ["...##...", "..####..", "..#####.", "..#####.", "..#####.", ".######.", "########", "...++..."], colors: ["#6e50ae", "#ffdc7a"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:bell"],
  details: ["Kills by your minions and risen count too."],
  onKill(ctx) {
    if (ctx.heal(ctx.player, 2) > 0) ctx.rise(ctx.player.location, "gold", { count: 8, radius: 0.5, size: 0.12, life: 0.7, color: [1, 0.35, 0.4] });
  },
};
