// Runebound imbue seal (engine/imbue.js): look up + right-click when it's full, and for 10 seconds every hit carries wind.
export default {
  id: "wind_seal",
  type: "seal",
  goesOn: "weapon",
  imbue: "wind",
  name: "Wind Seal",
  description: "Put it on your class weapon. Look up and right-click to use it: for 10 seconds, your hits knock mobs back.",
  icon: { glyph: ["........", "#####...", "....#...", "######..", "......#.", "#######.", ".....#..", "........"], colors: ["#96f2d7", "#ffffff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:feather", "minecraft:feather"],
  details: ["One imbue seal per weapon. While it's active, skills with no element of their own (like the Fighter's) carry wind too.", "It empties when you use it and fills up again by itself, faster near amethyst."],
  /** On top of the weapon's own damage (health points: 2 = 1 heart). */
  onImbueHit(ctx, mob) { ctx.apply(mob, { damage: 1, knock: 0.9, up: 0.2 }, ctx.dir, "wind"); },
};
