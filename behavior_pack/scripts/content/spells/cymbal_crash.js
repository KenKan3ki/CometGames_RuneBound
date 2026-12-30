// Runebound Bard: a hit that throws every mob back.
export default {
  id: "cymbal_crash",
  type: "spell",
  kind: "strike",
  cls: "bard",
  only: "instrument",
  shapes: ["area"], does: ["hits", "radius"],   // which runes work on it (engine/runes.js)
  name: "Cymbal Crash",
  description: "Your hit ends in a crash that sends mobs reeling.",
  level: 14,
  charge: 6,
  icon: { art16: true, glyph: [], colors: ["#f0c040", "#fff2b0"] },   // art_scripts/scroll_redesign/pictures
  recipe: ["minecraft:paper", "minecraft:copper_ingot", "minecraft:gold_nugget"],
  stats: [{ icon: "area", value: "4 blocks", caption: "area" }, { icon: "time", value: "3 sec", caption: "weak" }],
  tools: {
    instrument: {
      text: "Mobs within 4 blocks of you are thrown back and get Weakness for 3 seconds.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.reach(ctx.area(4));
        for (let k = 0; k < 2; k++) ctx.later(k * 2, () => ctx.wave(v.up(me, 1), "gold", { radius: 0.4, count: 30, speed: r * 2, size: 0.17, life: 0.45 }));
        ctx.sound("random.anvil_land", me, { volume: 0.25, pitch: 1.9 });
        ctx.sound("note.hat", me, { volume: 1, pitch: 0.5 });
        ctx.sound("random.glass", me, { volume: 0.4, pitch: 0.5 });
        let first;
        for (const e of ctx.mobsNear(me, r)) { ctx.apply(e, { knock: 1.1, up: 0.3, effects: [["weakness", 60, 0]] }, v.sub(e.location, me), "arcane"); first ??= e; }
        return ctx.hitEntity(first) ?? { point: v.up(me, 1) };
      },
    },
  },
};
