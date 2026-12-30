// Runebound Vanguard: plant the banner and call every mob to you.
export default {
  id: "challenge",
  type: "spell",
  kind: "active",
  cls: "vanguard",
  only: "mace",
  shapes: ["area"], does: ["hits", "radius", "lasts"], noRunes: ["provoke", "grounded", "pull", "force"],   // which runes work on it (engine/runes.js)
  name: "Challenge",
  description: "Call out every mob around you. They are pulled in, taunted and weakened, and you take less damage for a while.",
  level: 8,
  cost: 40,
  icon: { art16: true, glyph: [], colors: ["#2f5a9e", "#f0c040"] },
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:white_wool"],
  stats: [{ icon: "time", value: "15 sec", caption: "taunted" }, { icon: "time", value: "8 sec", caption: "weakened" }, { icon: "time", value: "8 sec", caption: "resistance" }, { icon: "area", value: "10 blocks", caption: "area" }],
  tools: {
    mace: {
      text: "Mobs within 10 blocks are pulled toward you, taunted for 15 seconds and get Weakness for 8 seconds. You get Resistance II (40% less damage) for 8 seconds.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.area(10);
        ctx.sound("raid.horn", me, { volume: 0.6, pitch: 1.3 });
        ctx.sound("mob.irongolem.hit", me, { volume: 0.8, pitch: 0.7 });
        for (let k = 0; k < 4; k++) ctx.later(k * 3, () => ctx.wave(v.up(me, 1), "gold", { radius: 1 + k * 2, count: 30, speed: 0.5, size: 0.15, life: 0.45 }));
        ctx.effect(ctx.player, "resistance", 160, 1);
        let first;
        for (const e of ctx.mobsNear(me, r)) {
          ctx.apply(e, { effects: [["weakness", 160, 0]], pull: 8 }, v.sub(me, e.location), "steel");
          ctx.taunt(e, 300);
          first ??= e;
        }
        return ctx.hitEntity(first) ?? { point: v.up(me, 1) };
      },
    },
  },
};
