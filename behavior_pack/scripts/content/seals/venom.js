// Runebound imbue seal: how hits, bursts, kills and the end work is in engine/imbue.js, what a seal file can say in engine/seal_hooks.js.
/** Low over the ground, so you can still see the mob in it. */
function cloud(ctx, { at, r }) {
  ctx.smoke(ctx.v.up(at, 0.3), "poison", { which: "trail", count: 16, size: 0.3, speed: 1.2, life: 1.1, radius: r * 0.6, gravity: 0.3 });
  ctx.wave(ctx.v.up(at, 0.2), "poison", { radius: 0.4, count: 26, speed: r / 0.5, size: 0.18, life: 0.5 });
  ctx.sound("mob.slime.big", at, { volume: 0.9, pitch: 0.7 });
}
export default {
  id: "venom",
  type: "seal",
  goesOn: "weapon",
  imbue: "poison",
  name: "Venom Seal",
  description: "Put it on your class weapon. Look up and right-click to use it: your hits poison mobs for 3 seconds, and every 4th one leaves a toxic cloud.",
  icon: { glyph: ["...###..", "..##+##.", "..######", "..##....", ".####...", "...####.", "#...###.", ".#####.."], colors: ["#8caa1e", "#fbffdc"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:spider_eye"],
  details: ["The cloud hurts 3 times in 2 seconds, undead mobs too. A fire hit on a poisoned mob sets off a Blast."],
  /** On top of the hit itself, in health points (2 = 1 heart), at level 1. */
  hit: { damage: 3 },
  onImbueHit(ctx, mob) {
    // poison bites every 25 ticks: starting it over on each quick hit would keep it from ever biting
    const left = mob.getEffect("poison")?.duration ?? 0;
    if (left <= 25) ctx.effect(mob, "poison", 60, 0);
  },
  burst: {
    name: "Toxic cloud", damage: 3, radius: 3, hits: { effects: [["poison", 60, 1]] },
    look: cloud,
    /** The cloud bites twice more, a second apart, whoever is in it then. Its own damage works on undead mobs too. */
    then(ctx, o) {
      for (const t of [20, 40]) ctx.later(t, () => { cloud(ctx, o); o.strike(o.foes()); });
    },
  },
};
