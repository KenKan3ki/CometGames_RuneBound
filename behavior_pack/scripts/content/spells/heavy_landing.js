// Runebound Fighter: you come down sword first.
export default {
  id: "heavy_landing",
  type: "spell",
  cls: "fighter",
  only: "sword",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["area"], does: ["damage", "hits", "radius"],   // which runes work on it (engine/runes.js)
  name: "Heavy Landing",
  description: "You come down sword first, and the mobs around you take more the farther you fell. Made for armor, on Land.",
  level: 11,
  cost: 1,
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#8b9199"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:gravel"],
  stats: [{ icon: "damage", value: "2.5 hearts", caption: "damage" }, { icon: "damage", value: "6 hearts", caption: "at most" }, { icon: "area", value: "3 blocks", caption: "area" }],
  tools: {
    sword: {
      text: "Mobs within 3 blocks take about 2.5 hearts, and 1.25 more for every 3 blocks you fell, 6 hearts at most. On a weapon without a fall, you drive your sword into the ground.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.area(3), damage = Math.min(9.6, 4 + 2 * Math.floor(ctx.fell / 3)), big = damage / 9.6;
        for (let k = 0; k < 6; k++) ctx.glow(v.up(v.add(me, v.scale(ctx.flatDir, 0.7)), 0.2 + k * 0.28), "steel", { size: 0.24 - k * 0.015, life: 0.35 });   // the sword, stuck in the ground
        ctx.wave(v.up(me, 0.15), "steel", { radius: 0.5, count: 34, speed: r * 2.2, size: 0.16 + big * 0.1, life: 0.4 });
        ctx.debris(v.up(me, 0.1), "earth", { count: Math.round(8 + big * 14), speed: 3 + big * 3, size: 0.08 });
        ctx.sound("random.anvil_land", me, { volume: 0.3 + big * 0.4, pitch: 1.2 - big * 0.4 });
        ctx.sound("mace.smash_ground", me, { volume: 0.8, pitch: 1.2 });
        ctx.shake(0.08 + big * 0.15, 0.2);
        let first;
        for (const e of ctx.mobsNear(me, r)) { ctx.apply(e, { damage, knock: 0.35, up: 0.15 }, v.sub(e.location, me), "steel"); first ??= e; }
        return ctx.hitEntity(first) ?? { point: v.up(me, 0.5) };
      },
    },
  },
};
