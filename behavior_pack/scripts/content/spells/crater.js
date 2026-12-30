// Runebound Vanguard: the farther you fall, the harder you land.
export default {
  id: "crater",
  type: "spell",
  cls: "vanguard",
  only: "mace",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["area"], does: ["damage", "hits", "radius"],   // which runes work on it (engine/runes.js)
  name: "Crater",
  description: "Turn a fall into an attack: the fall's damage is healed back, and the mobs around you take more the farther you fell. Made for armor, on Land.",
  level: 8,
  cost: 15,
  icon: { art16: true, glyph: [], colors: ["#3a3c44", "#f0821e"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:cobblestone", "minecraft:iron_nugget"],
  stats: [{ icon: "damage", value: "1 heart", caption: "2 blocks" }, { icon: "damage", value: "6 hearts", caption: "at most" }, { icon: "area", value: "4 blocks", caption: "area" }],
  tools: {
    mace: {
      text: "Mobs within 4 blocks take 1 heart for every 2 blocks you fell, 6 hearts at most, and what the fall cost you is healed back. On a weapon, it counts as a fall of 3 blocks.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.area(4), fell = Math.max(3, ctx.fell), damage = Math.min(12, fell), big = damage / 12;
        ctx.healFall();
        ctx.wave(v.up(me, 0.15), "earth", { radius: 0.5, count: 40, speed: r * 2, size: 0.2 + big * 0.12, life: 0.5 });
        for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; ctx.later(1 + (k % 3), () => ctx.debris(v.add(me, { x: Math.cos(a) * r * 0.55, y: 0.1, z: Math.sin(a) * r * 0.55 }), "earth", { count: 4 + Math.round(big * 6), speed: 3 + big * 4, size: 0.1 })); }
        ctx.smoke(v.up(me, 0.1), "earth", { count: 10 + Math.round(big * 12), speed: 2.5, size: 0.3, radius: 1.2, color: [0.5, 0.45, 0.4] });
        ctx.sound("random.explode", me, { volume: 0.4 + big * 0.5, pitch: 1.2 - big * 0.4 });
        ctx.sound("mace.heavy_smash_ground", me, { volume: 0.9 });
        ctx.shake(0.12 + big * 0.2, 0.25);
        let first;
        for (const e of ctx.mobsNear(me, r)) { ctx.apply(e, { damage, knock: 0.4 + big * 0.5, up: 0.25 }, v.sub(e.location, me), "steel"); first ??= e; }
        return ctx.hitEntity(first) ?? { point: v.up(me, 0.5) };
      },
    },
  },
};
