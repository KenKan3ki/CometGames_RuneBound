// Runebound imbue seal (engine/imbue.js): look up + right-click when it's full, and for 10 seconds every hit carries frost.
export default {
  id: "frost_seal",
  type: "seal",
  goesOn: "weapon",
  imbue: "frost",
  name: "Frost Seal",
  description: "Put it on your class weapon. Look up and right-click to use it: for 10 seconds, your hits slow mobs down (Chilled).",
  icon: { glyph: ["...#....", ".#.#.#..", "..###...", "###+###.", "..###...", ".#.#.#..", "...#....", "........"], colors: ["#1c7ed6", "#d0ebff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:packed_ice"],
  details: ["One imbue seal per weapon. While it's active, skills with no element of their own (like the Fighter's) carry frost too.", "It empties when you use it and fills up again by itself, faster near amethyst."],
  /** On top of the weapon's own damage (health points: 2 = 1 heart). */
  onImbueHit(ctx, mob) { ctx.apply(mob, { damage: 2, slow: [60, 1] }, ctx.dir, "frost"); },
};
