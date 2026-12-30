// Runebound Necromancer: the dead are still good for something.
export default {
  id: "corpse_burst",
  type: "spell",
  kind: "active",
  cls: "necromancer",
  only: "scythe",
  shapes: ["area"], does: ["damage", "hits", "radius"], noRunes: ["twin"],   // which runes work on it (engine/runes.js)
  subAt: "you",
  element: "shadow",
  name: "Corpse Burst",
  description: "The mob that died last near you bursts, and everything around it is hurt. A mob you burst can't be raised any more.",
  level: 7,
  cost: 2,
  canCast: (ctx) => (ctx.deathsNear(16).length ? undefined : "Nothing died near you"),
  icon: { art16: true, glyph: [], colors: ["#8e1a1a", "#d8d0b0"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:gunpowder", "minecraft:bone"],
  stats: [{ icon: "damage", value: "3 hearts", caption: "damage" }, { icon: "area", value: "3 blocks", caption: "area" }, { icon: "reach", value: "16 blocks", caption: "reach" }, { icon: "time", value: "30 sec", caption: "at most" }],
  tools: {
    scythe: {
      text: "Works on the newest death within 16 blocks, up to 30 seconds old. Mobs within 3 blocks of that spot take 3 hearts and are thrown back.",
      cast(ctx) {
        const { v } = ctx, d = ctx.deathsNear(16)[0];
        if (!d) return undefined;
        ctx.useDeath(d);
        const at = v.up(d.loc, 0.4), r = ctx.area(3), bone = [0.93, 0.9, 0.78];
        ctx.streak(ctx.origin, at, "void", { step: 0.7, size: 0.12 });
        ctx.wave(at, "shadow", { radius: 0.4, count: 36, speed: r * 2.4, size: 0.22, life: 0.45 });
        ctx.debris(at, "earth", { count: 22, speed: 6.5, size: 0.11, color: bone });
        ctx.burst(at, "void", { count: 18, speed: 5, size: 0.18, life: 0.6 });
        ctx.smoke(at, "shadow", { which: "trail", count: 10, speed: 2, size: 0.3, radius: 0.6 });
        ctx.sound("random.explode", at, { volume: 0.7, pitch: 0.9 });
        ctx.sound("mob.skeleton.death", at, { volume: 1, pitch: 0.6 });
        let first;
        for (const e of ctx.mobsNear(at, r)) { ctx.apply(e, { damage: 6, knock: 0.6, up: 0.3 }, v.sub(e.location, d.loc), "shadow"); first ??= e; }
        return ctx.hitEntity(first) ?? { point: at };
      },
    },
  },
};
