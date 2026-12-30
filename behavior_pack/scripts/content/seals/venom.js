// Runebound imbue seal (engine/imbue.js): look up + right-click when it's full. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "venom",
  type: "seal",
  goesOn: "weapon",
  imbue: "poison",
  name: "Venom Seal",
  description: "Put it on your class weapon. Look up and right-click to use it: for 10 seconds, your hits poison mobs for 3 seconds.",
  icon: { glyph: ["...###..", "..##+##.", "..######", "..##....", ".####...", "...####.", "#...###.", ".#####.."], colors: ["#8caa1e", "#fbffdc"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:spider_eye"],
  details: ["One imbue seal per weapon. While it's active, skills with no element of their own (like the Fighter's) carry poison too.", "It empties when you use it and fills up again by itself, faster near amethyst.", "A fire hit on a poisoned mob sets off a Blast. Undead mobs can't be poisoned, but the Blast works on them."],
  onImbueHit(ctx, mob) {
    // poison bites every 25 ticks: starting it over on each quick hit would keep it from ever biting
    const left = mob.getEffect("poison")?.duration ?? 0;
    ctx.apply(mob, { effects: left > 25 ? [] : [["poison", 60, 0]] }, ctx.dir, "poison");
  },
};
