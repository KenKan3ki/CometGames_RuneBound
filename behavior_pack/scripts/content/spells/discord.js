// Runebound Bard: a harsh chord that blasts the mobs in front of you.
export default {
  id: "discord",
  type: "spell",
  kind: "active",
  cls: "bard",
  only: "instrument",
  shapes: ["area"], does: ["damage", "hits", "radius"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Discord",
  description: "A harsh chord that blasts the mobs in front of you. They are hurt, pushed back, and left weak and slow.",
  level: 6,
  cost: 25,
  icon: { art16: true, glyph: [], colors: ["#6e5a8f", "#f0c040"] },
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:note_block"],
  stats: [{ icon: "damage", value: "3 hearts", caption: "damage" }, { icon: "time", value: "5 sec", caption: "weak, slow" }, { icon: "reach", value: "8 blocks", caption: "reach" }],
  tools: {
    instrument: {
      text: "Mobs up to 8 blocks in front of you take 3 hearts, are pushed back, and get Weakness and Slowness for 5 seconds.",
      cast(ctx) {
        const { v } = ctx, me = v.up(ctx.player.location, 1), r = ctx.area(8);
        ctx.sound("note.bass", me, { volume: 1, pitch: 0.5 });
        ctx.sound("mob.warden.sonic_boom", me, { volume: 0.4, pitch: 1.6 });
        for (let k = 1; k <= 4; k++) ctx.later(k, () => ctx.wave(v.add(me, v.scale(ctx.dir, k * 1.8)), "arcane", { radius: 0.4 + k * 0.5, count: 16, speed: 0.6, size: 0.12, life: 0.35 }));
        let first;
        for (const e of ctx.mobsNear(ctx.player.location, r)) {
          const to = v.sub(v.up(e.location, 1), me), d = v.len(to);
          if (d > 0.5 && v.dot(v.scale(to, 1 / d), ctx.dir) < 0.5) continue;   // about a 120 degree cone
          ctx.apply(e, { damage: 6, knock: 1.1, up: 0.3, effects: [["weakness", 100, 0], ["slowness", 100, 0]] }, ctx.dir, "arcane");
          first ??= e;
        }
        return ctx.hitEntity(first) ?? { point: v.add(me, v.scale(ctx.dir, 3)) };
      },
    },
  },
};
