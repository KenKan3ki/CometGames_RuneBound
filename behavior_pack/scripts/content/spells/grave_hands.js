// Runebound Necromancer: hands out of the ground that hold on.
export default {
  id: "grave_hands",
  type: "spell",
  cls: "necromancer",
  only: "scythe",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["area"], does: ["hits", "radius"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Grave Hands",
  description: "Bone hands reach out of the ground and hold on to every mob around you. Made for armor, on Land. On a weapon, they come up where you stand.",
  level: 8,
  cost: 1,
  icon: { art16: true, glyph: [], colors: ["#d8d0b0", "#4a2a14"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:rotten_flesh", "minecraft:rotten_flesh"],
  stats: [{ icon: "time", value: "2 sec", caption: "held" }, { icon: "area", value: "3 blocks", caption: "area" }],
  tools: {
    scythe: {
      text: "Mobs within 3 blocks of you can't move for 2 seconds. They can still hit you, so step back.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.area(3), bone = [0.93, 0.9, 0.78];
        /** One hand: five fingers that rise out of the ground and close. */
        const hand = (at) => { for (let t = 0; t < 40; t += 4) ctx.later(t + 1, () => { const h = Math.min(1, (t + 4) / 12) * 0.9, w = t < 10 ? 0.45 : 0.3; for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; for (const y of [0.35, 0.7, 1]) ctx.glow(v.add(at, { x: Math.cos(a) * w, y: h * y, z: Math.sin(a) * w }), "earth", { size: 0.13, life: 0.26, color: bone, shape: "chip" }); } }); };
        ctx.wave(v.up(me, 0.1), "shadow", { radius: 0.5, count: 24, speed: r * 1.6, size: 0.17, life: 0.5 });
        ctx.sound("mob.skeleton.step", me, { volume: 1, pitch: 0.6 });
        ctx.sound("dig.soul_sand", me, { volume: 1, pitch: 0.7 });
        let first;
        for (const e of ctx.mobsNear(me, r)) {
          ctx.debris(v.up(e.location, 0.1), "earth", { count: 6, speed: 3, size: 0.07 });
          hand({ ...e.location });
          ctx.apply(e, { effects: [["slowness", 40, 6]] }, v.sub(e.location, me), "shadow");
          first ??= e;
        }
        if (!first) for (const a of [0, 120, 240]) hand(v.add(me, v.scale(v.rotY({ x: 1, y: 0, z: 0 }, a), 1.5)));
        return ctx.hitEntity(first) ?? { point: v.up(me, 0.5) };
      },
    },
  },
};
