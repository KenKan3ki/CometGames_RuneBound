// Runebound Bard: a loud note that throws back whoever gets close.
export default {
  id: "startle",
  type: "spell",
  cls: "bard",
  only: "instrument",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["area"], does: ["hits", "radius"], noRunes: ["pull"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Startle",
  description: "One sudden, very loud note: every mob close to you is thrown back. Made for armor, on Get hurt, to get some room.",
  level: 8,
  cost: 10,
  icon: { art16: true, glyph: [], colors: ["#b23c94", "#ffd64f"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:note_block"],
  stats: [{ icon: "area", value: "4 blocks", caption: "area" }],
  tools: {
    instrument: {
      text: "Mobs within 4 blocks of you are thrown back. It does no damage.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.reach(ctx.area(4));
        ctx.sound("note.snare", me, { volume: 1, pitch: 0.7 });
        ctx.sound("note.bell", me, { volume: 1, pitch: 0.6 });
        ctx.sound("mob.warden.sonic_boom", me, { volume: 0.25, pitch: 1.9 });
        for (let k = 0; k < 3; k++) ctx.later(k, () => ctx.wave(v.up(me, 0.6 + k * 0.4), "arcane", { radius: 0.4 + k * 0.4, count: 26, speed: r * 2, size: 0.17, life: 0.4 }));
        let first;
        for (const e of ctx.mobsNear(me, r)) { ctx.apply(e, { knock: 1.35, up: 0.35 }, v.sub(e.location, me), "arcane"); first ??= e; }
        return ctx.hitEntity(first) ?? { point: v.up(me, 1) };
      },
    },
  },
};
