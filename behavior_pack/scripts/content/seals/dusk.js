// Runebound imbue seal: how hits, bursts, kills and the end work is in engine/imbue.js, what a seal file can say in engine/seal_hooks.js.
export default {
  id: "dusk",
  type: "seal",
  goesOn: "weapon",
  imbue: "shadow",
  carries: "dusk",
  name: "Dusk Seal",
  description: "Put it on your class weapon. Look up and right-click to use it: your hits give Weakness and Wither for 4 seconds, and every 4th one covers everything around it in darkness.",
  icon: { glyph: ["..###...", ".##...#.", "##...###", "##....#.", "##......", "###....#", ".######.", "..####.."], colors: ["#5a3a6e", "#f6d9c4"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:wither_rose"],
  details: ["In the dark, mobs wither twice as fast and can't see you for 3 seconds."],
  /** On top of the hit itself, in health points (2 = 1 heart), at level 1. */
  hit: { damage: 3, effects: [["weakness", 80, 0]] },
  onImbueHit(ctx, mob) {
    // Wither bites every 40 ticks: starting it over on each quick hit would keep it from ever biting
    if ((mob.getEffect("wither")?.duration ?? 0) <= 40) ctx.effect(mob, "wither", 80, 0);
  },
  burst: {
    name: "Nightfall", damage: 5, radius: 4, hits: { effects: [["wither", 100, 1], ["blindness", 60, 0]] },
    look(ctx, { at, r }) {
      ctx.smoke(ctx.v.up(at, 0.4), "shadow", { which: "trail", count: 18, size: 0.32, speed: 1.6, life: 1, radius: r * 0.5 });
      ctx.wave(ctx.v.up(at, 0.2), "shadow", { radius: 0.4, count: 34, speed: r / 0.4, size: 0.2, life: 0.4 });
      ctx.sound("mob.wither.shoot", at, { volume: 0.5, pitch: 0.6 });
    },
  },
};
