// Runebound Barbarian: when you land, the mobs around you feel it.
export default {
  id: "rough_landing",
  type: "spell",
  cls: "barbarian",
  only: "axe",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["area"], does: ["damage", "hits", "radius"],   // which runes work on it (engine/runes.js)
  name: "Rough Landing",
  description: "You land hard, and the mobs around your feet are hurt and slowed. Made for armor, on Land. On a weapon, you stomp where you stand.",
  level: 8,
  cost: 10,
  icon: { art16: true, glyph: [], colors: ["#94612f", "#d8d0b0"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:gravel", "minecraft:leather"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "damage" }, { icon: "time", value: "3 sec", caption: "slowed" }, { icon: "area", value: "3 blocks", caption: "area" }],
  tools: {
    axe: {
      text: "Mobs within 3 blocks of you take 2 hearts and get Slowness II for 3 seconds. On armor it goes off when you land from a fall of 3 blocks or more.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.area(3);
        ctx.wave(v.up(me, 0.15), "earth", { radius: 0.5, count: 34, speed: r * 2, size: 0.2, life: 0.45 });
        ctx.debris(v.up(me, 0.1), "earth", { count: 18, speed: 5, size: 0.09, radius: 1 });
        ctx.smoke(v.up(me, 0.1), "earth", { count: 10, speed: 2.4, size: 0.24, radius: 0.8, color: [0.6, 0.52, 0.43] });
        ctx.sound("mob.ravager.stun", me, { volume: 0.5, pitch: 0.8 });
        ctx.sound("dig.gravel", me, { volume: 1, pitch: 0.6 });
        ctx.shake(0.15, 0.2);
        let first;
        for (const e of ctx.mobsNear(me, r)) { ctx.apply(e, { damage: 4, slow: [60, 1], knock: 0.2, up: 0.2 }, v.sub(e.location, me), "steel"); first ??= e; }
        return ctx.hitEntity(first) ?? { point: v.up(me, 0.5) };
      },
    },
  },
};
