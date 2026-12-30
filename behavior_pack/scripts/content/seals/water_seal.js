// Runebound imbue seal (engine/imbue.js): look up + right-click when it's full, and for 10 seconds every hit carries water.
export default {
  id: "water_seal",
  type: "seal",
  goesOn: "weapon",
  imbue: "water",
  name: "Water Seal",
  description: "Put it on your class weapon. Look up and right-click to use it: for 10 seconds, your hits soak mobs (Wet).",
  icon: { glyph: ["...#....", "..#+#...", "..#+#...", ".#+++#..", "#+++++#.", "#+++++#.", ".#+++#..", "..###..."], colors: ["#1864ab", "#a5d8ff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:prismarine_shard"],
  details: ["One imbue seal per weapon. While it's active, skills with no element of their own (like the Fighter's) carry water too.", "It empties when you use it and fills up again by itself, faster near amethyst."],
  /** On top of the weapon's own damage (health points: 2 = 1 heart). */
  onImbueHit(ctx, mob) { ctx.apply(mob, { damage: 1 }, ctx.dir, "water"); },
};
