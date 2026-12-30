// Runebound seal, always on while you wear or hold it. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "gleaner",
  type: "seal",
  name: "Gleaner",
  description: "Put it on a class weapon or a piece of armor. What your kills drop goes straight into your bag.",
  icon: { glyph: ["##....##", "##....##", "++....++", "++....++", "++....++", "++....++", ".++++++.", "..++++.."], colors: ["#ae9668", "#fffbea"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:hopper"],
  details: ["With a full bag, the rest stays where the mob died.", "Kills by your minions and risen count too. XP still drops as usual."],
  onKill(ctx, mob) { ctx.bagDrops(mob); },
};
