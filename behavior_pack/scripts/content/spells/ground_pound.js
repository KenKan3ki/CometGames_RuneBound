// Runebound Vanguard: rings of shockwave roll out from the mace.
export default {
  id: "ground_pound",
  type: "spell",
  kind: "strike",
  cls: "vanguard",
  only: "mace",
  shapes: ["area"], does: ["damage", "hits", "radius"],   // which runes work on it (engine/runes.js)
  name: "Ground Pound",
  description: "Pound the ground. A shockwave rolls out around you and hits, slows and taunts every mob it reaches.",
  level: 4,
  charge: 6,
  icon: { art16: true, glyph: [], colors: ["#8d97a1", "#9c7a4d"] },
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:gunpowder"],
  stats: [{ icon: "damage", value: "2.5 hearts", caption: "damage" }, { icon: "time", value: "3 sec", caption: "slowed" }, { icon: "time", value: "10 sec", caption: "taunted" }, { icon: "area", value: "5 blocks", caption: "area" }],
  tools: {
    mace: {
      text: "The shockwave reaches 5 blocks around you. Every mob it reaches takes 2.5 hearts, is thrown up, gets Slowness II for 3 seconds and is taunted for 10 seconds.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.area(5), done = new Set(), l = ctx.landLater();
        ctx.debris(v.up(me, 0.1), "earth", { count: 14, speed: 5, size: 0.09 });
        ctx.sound("random.explode", me, { volume: 0.5, pitch: 1.2 });
        ctx.sound("random.anvil_land", me, { volume: 0.5, pitch: 0.7 });
        ctx.shake(0.18, 0.25);
        const rings = 4;
        for (let k = 0; k < rings; k++) ctx.later(k * 2, () => {
          const rr = r * (k + 1) / rings;
          ctx.wave(v.up(me, 0.15), "steel", { radius: rr, count: 14 + k * 8, speed: 0.4, size: 0.15, life: 0.35 });
          for (const e of ctx.mobsNear(me, rr)) {
            if (done.has(e.id)) continue;
            done.add(e.id);
            ctx.apply(e, { damage: 5, up: 0.45, slow: [60, 1] }, v.sub(e.location, me), "steel");
            ctx.taunt(e, 200);
            l.land(ctx.hitEntity(e));
          }
          if (k === rings - 1) l.done();
        });
        return l.promise;
      },
    },
  },
};
