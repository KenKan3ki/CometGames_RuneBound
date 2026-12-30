// Runebound Mage: a ring of frost around you that slows everything it touches.
export default {
  id: "frost_nova",
  type: "spell",
  kind: "hybrid",
  cls: "mage",
  only: "wand",
  shapes: ["area"], does: ["damage", "hits", "radius"], noRunes: ["frostbite"],   // which runes work on it (engine/runes.js)
  element: "frost",
  name: "Frost Nova",
  description: "Frost bursts out around you. It hurts and slows every mob close to you.",
  level: 4,          // the class level that unlocks it (the scroll is given then; it can also be crafted)
  cost: 20,
  charge: 4,
  icon: { glyph: ["#..#..#.", ".#.#.#..", "..+#+...", "###+###.", "..+#+...", ".#.#.#..", "#..#..#.", "........"], colors: ["#1c7ed6", "#d0ebff"] },
  recipe: ["minecraft:paper", "minecraft:snowball", "minecraft:snowball"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "damage" }, { icon: "time", value: "4 sec", caption: "slowed" }, { icon: "area", value: "5 blocks", caption: "area" }],
  tools: {
    wand: {
      text: "Every mob within 5 blocks of you takes 2 hearts and gets Slowness III for 4 seconds.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = 5 * (ctx.mod.areaMult ?? 1);
        ctx.wave(v.up(me, 0.3), "frost", { radius: 0.5, count: 48, speed: r * 1.8, size: 0.2, life: 0.5 });
        ctx.burst(v.up(me, 1), "frost", { count: 20, speed: 3, size: 0.16, life: 0.5 });
        ctx.elementSound("frost", "cast", me);
        let first;
        for (const e of ctx.mobsNear(me, r)) {
          ctx.apply(e, { damage: 4, slow: [80, 2], knock: 0.4 }, v.sub(e.location, me), "frost");
          first ??= e;
        }
        return ctx.hitEntity(first);
      },
    },
  },
};
