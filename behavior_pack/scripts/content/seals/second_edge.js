// Runebound seal, always on while you hold the weapon. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "second_edge",
  type: "seal",
  goesOn: "weapon",
  name: "Second Edge",
  description: "Put it on your class weapon. Every 5th hit strikes twice.",
  icon: { glyph: [".....#.#", "....#.##", "...#.##.", "..#.##..", ".#.##...", ".###....", "..##....", ".#.#...."], colors: ["#a62f3e", "#f2f5fa"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:flint"],
  details: ["Your weapon, arrows and skills all count.", "Hits count once every half second. A skill that hits several mobs strikes all of them twice."],
  extraDamage(ctx, mob, hit) {
    const s = ctx.state(), now = ctx.now, e = (s.secondEdge ??= { at: -99, n: 0 });
    if (now - e.at >= 10) { e.at = now; e.n = (e.n % 5) + 1; if (e.n === 5) ctx.sound("item.trident.hit", mob.location, { volume: 0.6, pitch: 1.5 }); }
    if (e.n < 5) return 0;
    const at = ctx.v.up(mob.location, 1.1), side = ctx.v.scale({ x: -ctx.flatDir.z, y: 0.7, z: ctx.flatDir.x }, 0.8);
    ctx.later(3, () => ctx.streak(ctx.v.sub(at, side), ctx.v.add(at, side), "steel", { step: 0.12, size: 0.14, life: 0.25 }));   // the second cut
    return hit.damage;
  },
};
