// Runebound imbue seal (engine/imbue.js): look up + right-click when it's full, and for 10 seconds every hit carries storm.
export default {
  id: "storm_seal",
  type: "seal",
  goesOn: "weapon",
  imbue: "storm",
  name: "Storm Seal",
  description: "Put it on your class weapon. Look up and right-click to use it: for 10 seconds, your hits add a jolt of lightning.",
  icon: { glyph: ["....##..", "...##...", "..##....", ".#####..", "....##..", "...##...", "..##....", ".#......"], colors: ["#f59f00", "#fff3bf"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:lightning_rod"],
  details: ["One imbue seal per weapon. While it's active, skills with no element of their own (like the Fighter's) carry storm too.", "It empties when you use it and fills up again by itself, faster near amethyst."],
  /** On top of the weapon's own damage (health points: 2 = 1 heart). */
  onImbueHit(ctx, mob) { ctx.apply(mob, { damage: 3 }, ctx.dir, "storm"); },
};
