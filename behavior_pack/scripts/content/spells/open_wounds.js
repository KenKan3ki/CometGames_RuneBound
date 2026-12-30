// Runebound Barbarian: all of it, now.
export default {
  id: "open_wounds",
  type: "spell",
  kind: "active",
  cls: "barbarian",
  only: "axe",
  shapes: ["area"], does: ["hits", "radius"], noRunes: ["linger"],   // which runes work on it (engine/runes.js)
  subText: "does half the damage",
  name: "Open Wounds",
  description: "Every wound you made opens at once. Use it on mobs that bleed from Rend or Chain Hook.",
  level: 35,
  cost: 30,
  canCast: (ctx) => (ctx.mobsNear(ctx.here, ctx.area(10)).some((e) => ctx.bleedLeft(e) > 0) ? undefined : ctx.pressed ? "No mob near you is bleeding" : "~nothing bleeds"),
  icon: { art16: true, glyph: [], colors: ["#8e1a1a", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:redstone", "minecraft:redstone", "minecraft:flint"],
  stats: [{ icon: "damage", value: "double", caption: "bleeding" }, { icon: "area", value: "10 blocks", caption: "area" }],
  tools: {
    axe: {
      text: "Every bleeding mob within 10 blocks takes all the damage it still had to bleed, doubled, in one hit. After that it no longer bleeds.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.area(10), red = [0.8, 0.04, 0.05], sure = ctx.sure();
        ctx.sound("mob.ravager.bite", me, { volume: 1, pitch: 0.7 });
        ctx.wave(v.up(me, 1), "fire", { radius: 0.5, count: 36, speed: r * 2, size: 0.18, life: 0.45, color: red });
        let first;
        for (const e of ctx.mobsNear(me, r)) {
          const n = ctx.bleedLeft(e, true);
          if (!(n > 0)) continue;
          first ??= e;
          const at = v.up(e.location, 1);
          for (let k = -1; k <= 1; k++) ctx.streak(v.add(at, { x: k * 0.3 - 0.35, y: 0.7, z: 0 }), v.add(at, { x: k * 0.3 + 0.35, y: -0.6, z: 0 }), "fire", { step: 0.12, size: 0.2, life: 0.4, color: red });   // three claw marks
          ctx.burst(at, "fire", { count: 10 + n * 2, speed: 4.5, size: 0.14, gravity: -9, color: red });
          ctx.sound("mob.slime.squish", at, { volume: 0.8, pitch: 0.7 });
          sure.apply(e, { damage: n * 2 }, v.sub(e.location, me), "steel");
        }
        return ctx.hitEntity(first) ?? { point: v.up(me, 1) };
      },
    },
  },
};
