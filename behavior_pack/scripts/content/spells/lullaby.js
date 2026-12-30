// Runebound Bard: puts the mobs around you to sleep.
export default {
  id: "lullaby",
  type: "spell",
  kind: "hybrid",
  cls: "bard",
  only: "instrument",
  shapes: ["area"], does: ["hits", "radius"], noRunes: ["ignite", "linger", "pull", "force"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Lullaby",
  description: "A soft tune puts the mobs around you to sleep. They wake up when something hurts them, so run, or pick them off one by one. Good on Hold right-click.",
  level: 10,
  cost: 25,
  charge: 4,
  icon: { art16: true, glyph: [], colors: ["#1c3a78", "#ffd64f"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:white_wool"],
  stats: [{ icon: "time", value: "5 sec", caption: "asleep" }, { icon: "area", value: "8 blocks", caption: "area" }],
  tools: {
    instrument: {
      text: "Mobs within 8 blocks sleep for 5 seconds, or until something hurts them. They can't move or attack. It doesn't work on bosses.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.area(8);
        [0, 6, 12, 18].forEach((t, k) => ctx.later(t + 1, () => { ctx.sound("note.harp", me, { volume: 0.8, pitch: [1.2, 1, 0.9, 0.7][k] }); ctx.wave(v.up(me, 0.3), "holy", { radius: 1 + k * r * 0.24, count: 26 + k * 8, speed: 0.6, size: 0.15, life: 0.8, color: [0.55, 0.65, 1] }); }));
        let first, n = 0;
        for (const e of ctx.mobsNear(me, r)) {
          ctx.apply(e, {}, v.sub(e.location, me), "arcane");
          if (!ctx.sleep(e, 100)) continue;
          first ??= e; n++;
          for (let t = 4; t < 100; t += 14) ctx.later(t, () => { if (ctx.isAsleep(e)) ctx.rise(v.up(e.location, ctx.headOf(e) - 0.3), "holy", { count: 2, radius: 0.2, size: 0.16, life: 1.1, speed: 0.7, color: [0.7, 0.8, 1] }); });
        }
        if (n) ctx.notify(`§b${n} mob${n > 1 ? "s" : ""} fall${n > 1 ? "" : "s"} asleep`, 40);
        return ctx.hitEntity(first) ?? { point: v.up(me, 1) };
      },
    },
  },
};
