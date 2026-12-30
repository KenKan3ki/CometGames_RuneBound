// Runebound seal, always on while you wear or hold it. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "barbed",
  type: "seal",
  goesOn: "armor",
  name: "Barbed",
  description: "Put it on a piece of armor. Mobs that hit you up close take 1 heart.",
  icon: { glyph: ["...##...", ".#.##...", ".#.##.#.", ".####.#.", "...####.", "...##...", "...##...", "...##..."], colors: ["#5b5b6b", "#d6f09a"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:cactus"],
  details: ["Not for arrows, explosions or your party.", "On two pieces it still counts once."],
  onHurt(ctx, damage, by, cause) {
    if (cause !== "entityAttack" || !by?.isValid || !ctx.isFoe(by)) return;
    ctx.with({ chained: true }).hurt(by, 2, "thorns");   // chained: it isn't one of your hits, so no Momentum and the like
    ctx.burst(ctx.v.up(by.location, 1), "nature", { count: 6, speed: 2, size: 0.1, life: 0.4 });
  },
};
