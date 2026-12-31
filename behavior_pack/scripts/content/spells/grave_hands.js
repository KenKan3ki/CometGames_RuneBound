// Runebound Necromancer: hands out of the ground that hold on.
const WIDE = /golem|ravager|hoglin|zoglin|spider$|warden|wither$|cow|horse|polar_bear|mammoth|camel|sniffer/;   // legs farther apart than a zombie's
export default {
  id: "grave_hands",
  type: "spell",
  kind: "guard",
  cls: "necromancer",
  only: "scythe",
  shapes: ["area"], does: ["hits", "radius"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Grave Hands",
  description: "Bone hands reach out of the ground and hold on to every mob around you. Best on Land.",
  level: 2,
  charge: 3,
  icon: { art16: true, glyph: [], colors: ["#d8d0b0", "#4a2a14"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:rotten_flesh", "minecraft:rotten_flesh"],
  stats: [{ icon: "time", value: "2 sec", caption: "held" }, { icon: "area", value: "3 blocks", caption: "area" }],
  tools: {
    scythe: {
      text: "Mobs within 3 blocks of you can't move for 2 seconds. They can still hit you, so step back.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.area(3);
        /** Two hands of bone that break out of the soil round `at` and close. */
        const hand = (at, size = 1) => ctx.model("grave_hands", at, { life: 2, yaw: Math.random() * 360, scale: size });
        ctx.wave(v.up(me, 0.1), "shadow", { radius: 0.5, count: 24, speed: r * 1.6, size: 0.17, life: 0.5 });
        ctx.sound("mob.skeleton.step", me, { volume: 1, pitch: 0.6 });
        ctx.sound("dig.soul_sand", me, { volume: 1, pitch: 0.7 });
        let first;
        for (const e of ctx.mobsNear(me, r)) {
          ctx.debris(v.up(e.location, 0.1), "earth", { count: 6, speed: 3, size: 0.07 });
          hand({ ...e.location }, WIDE.test(e.typeId) ? 1.6 : 1);
          ctx.apply(e, { effects: [["slowness", 40, 6]] }, v.sub(e.location, me), "shadow");
          first ??= e;
        }
        if (!first) for (const a of [0, 120, 240]) hand(v.add(me, v.scale(v.rotY({ x: 1, y: 0, z: 0 }, a), 1.5)));
        return ctx.hitEntity(first) ?? { point: v.up(me, 0.5) };
      },
    },
  },
};
