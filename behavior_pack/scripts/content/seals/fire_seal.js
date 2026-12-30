// Runebound imbue seal (engine/imbue.js): look up + right-click when it's full, and for 10 seconds every hit carries fire.
export default {
  id: "fire_seal",
  type: "seal",
  goesOn: "weapon",
  imbue: "fire",
  name: "Fire Seal",
  description: "Put it on your class weapon. Look up and right-click to use it: for 10 seconds, your hits set mobs on fire (Burning).",
  icon: { glyph: ["...#....", "..##....", "..#+#...", ".#++#.#.", ".#+++##.", "#++++#..", "#+++++#.", ".#####.."], colors: ["#e8590c", "#ffd43b"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:blaze_powder"],
  details: ["One imbue seal per weapon. While it's active, skills with no element of their own (like the Fighter's) carry fire too.", "It empties when you use it and fills up again by itself, faster near amethyst."],
  /** On top of the weapon's own damage (health points: 2 = 1 heart). */
  onImbueHit(ctx, mob) { ctx.apply(mob, { damage: 2, burn: 3 }, ctx.dir, "fire"); },
};
