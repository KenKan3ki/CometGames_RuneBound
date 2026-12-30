// Runebound Guard scroll for every class: armor that throws mobs off you.
export default {
  id: "rebuke",
  type: "spell",
  kind: "guard",
  shapes: ["area"], does: ["hits", "radius"],   // which runes work on it (engine/runes.js)
  element: "wind",
  name: "Rebuke",
  description: "What hits you gets thrown back, and so does everything beside it. Best on Get hurt.",
  level: 5,
  charge: 3,
  icon: { art16: true, glyph: [], colors: ["#c0392b", "#ffe0d0"] },   // art_scripts/scroll_redesign/pictures
  recipe: ["minecraft:paper", "minecraft:shield", "minecraft:feather"],
  stats: [{ icon: "area", value: "3 blocks", caption: "area" }],
  tools: {
    other: {
      text: "Every mob within 3 blocks of you is thrown back. It does no damage.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location, r = ctx.reach(ctx.area(3));
        let first;
        for (const e of ctx.mobsNear(me, r)) { ctx.apply(e, { knock: 1.2, up: 0.3 }, v.sub(e.location, me), "wind"); first ??= e; }
        for (let k = 0; k < 2; k++) ctx.later(k * 2, () => ctx.wave(v.up(me, 0.5 + k * 0.6), "wind", { radius: 0.4, count: 26, speed: r * 2.4, size: 0.17, life: 0.4 }));
        ctx.sound("item.shield.block", me, { volume: 0.8, pitch: 0.7 });
        ctx.sound("item.trident.riptide_1", me, { volume: 0.4, pitch: 1.4 });
        return ctx.hitEntity(first) ?? { point: v.up(me, 1) };
      },
    },
  },
};
