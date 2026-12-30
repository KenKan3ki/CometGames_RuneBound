// Runebound imbue seal (engine/imbue.js): look up + right-click when it's full. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "bramble",
  type: "seal",
  goesOn: "weapon",
  imbue: "nature",
  carries: "thorns",
  name: "Bramble Seal",
  description: "Put it on your class weapon. Look up and right-click to use it: for 10 seconds, your hits hold mobs in place for 1 second.",
  icon: { glyph: [".#...##.", "..#.##..", "...###..", ".#.##.##", "..###...", ".###....", ".##.#...", "##...#.."], colors: ["#386a2c", "#c2ea9c"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:vine"],
  details: ["One imbue seal per weapon. While it's active, skills with no element of their own (like the Fighter's) carry thorns too.", "It empties when you use it and fills up again by itself, faster near amethyst.", "A fire hit on a mob held this way sets off Wildfire."],
  onImbueHit(ctx, mob) { ctx.apply(mob, { slow: [20, 6] }, ctx.dir, "nature"); },
};
