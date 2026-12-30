// Runebound Vanguard: the ground rolls away from you, three times.
export default {
  id: "rolling_quake",
  type: "spell",
  kind: "active",
  cls: "vanguard",
  only: "mace",
  shapes: ["area"], does: ["damage", "hits", "radius"],   // which runes work on it (engine/runes.js)
  name: "Rolling Quake",
  description: "Strike the ground, and it rolls away from you in three waves. Each one reaches farther than the last.",
  level: 21,
  cost: 30,
  twinDelay: 34,
  icon: { art16: true, glyph: [], colors: ["#94612f", "#7c7f8a"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:cobblestone", "minecraft:cobblestone", "minecraft:iron_nugget"],
  stats: [{ icon: "damage", value: "1.5 hearts", caption: "each wave" }, { icon: "time", value: "3 sec", caption: "slowed" }, { icon: "area", value: "7 blocks", caption: "the widest" }],
  tools: {
    mace: {
      text: "The waves reach 3 blocks, then 5 blocks, then 7 blocks. Each one deals 1.5 hearts to the mobs it covers and gives Slowness I for 3 seconds, so a mob next to you feels all three.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, first = ctx.mobsNear(me, ctx.area(3))[0], sure = ctx.sure();
        ctx.slash("steel", "chop", 3);
        [3, 5, 7].forEach((size, k) => ctx.later(k * 11 + 1, () => {
          const r = ctx.area(size), n = 6 + k * 4;
          for (let j = 0; j < n; j++) { const a = (j / n) * Math.PI * 2 + k; ctx.debris(ctx.groundAt(v.add(me, { x: Math.cos(a) * r * 0.75, y: 0.1, z: Math.sin(a) * r * 0.75 })), "earth", { count: 4, speed: 4 + k, size: 0.1 }); }
          ctx.wave(v.up(me, 0.15), "earth", { radius: r * 0.35, count: 30 + k * 12, speed: r * 1.6, size: 0.22 + k * 0.04, life: 0.45 });
          ctx.sound("mace.heavy_smash_ground", me, { volume: 0.7 + k * 0.15, pitch: 1.1 - k * 0.15 });
          ctx.shake(0.1 + k * 0.05, 0.25);
          for (const e of ctx.mobsNear(me, r)) sure.apply(e, { damage: 3, up: 0.18, slow: [60, 0] }, v.sub(e.location, me), "steel");
        }));
        return ctx.hitEntity(first) ?? { point: v.up(me, 0.5) };
      },
    },
  },
};
