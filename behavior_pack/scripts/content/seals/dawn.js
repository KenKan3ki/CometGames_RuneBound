// Runebound imbue seal: how hits, bursts, kills and the end work is in engine/imbue.js, what a seal file can say in engine/seal_hooks.js.
export default {
  id: "dawn",
  type: "seal",
  goesOn: "weapon",
  imbue: "holy",
  carries: "light",
  name: "Dawn Seal",
  description: "Put it on your class weapon. Look up and right-click to use it: your hits carry light that does twice as much to undead mobs, and every 4th one is a sunburst that sets them on fire.",
  icon: { glyph: ["#..#..#.", ".#...#..", "...++...", "..++++..", ".++++++.", ".++++++.", "########", ".######."], colors: ["#e8806a", "#fff0b0"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:glowstone_dust"],
  details: ["Undead: zombies, skeletons, phantoms, the Wither and the like."],
  /** On top of the hit itself, in health points (2 = 1 heart), at level 1. A Cleric's holy damage does double to undead already (engine/api.js hurt). */
  hit: { damage: 3, vs: (mob, ctx) => (ctx.cls !== "cleric" && ctx.isUndead(mob) ? 2 : 1) },
  burst: {
    name: "Sunburst", damage: 5, radius: 4, hits: { vs: (mob, ctx) => (ctx.cls !== "cleric" && ctx.isUndead(mob) ? 2 : 1) },
    look(ctx, { at, mid, r }) {
      ctx.burst(mid, "gold", { count: 26, speed: 6, size: 0.22, life: 0.5 });
      ctx.wave(ctx.v.up(at, 0.2), "gold", { radius: 0.4, count: 36, speed: r / 0.4, size: 0.2, life: 0.4 });
      ctx.rise(at, "holy", { count: 16, radius: 1.4, size: 0.16, life: 0.9 });
      ctx.sound("beacon.power", at, { volume: 0.8, pitch: 1.5 });
    },
    then(ctx, { mobs }) { for (const e of mobs) if (e.isValid && ctx.isUndead(e)) ctx.burn(e, 5); },
  },
};
