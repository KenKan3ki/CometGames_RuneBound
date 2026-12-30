// Runebound Ranger: watch your step.
export default {
  id: "caltrops",
  type: "spell",
  kind: "active",
  cls: "ranger",
  only: "bow",
  shapes: ["area"], does: ["damage", "hits", "radius", "lasts", "reach"], noRunes: ["linger"],   // which runes work on it (engine/runes.js)
  name: "Caltrops",
  description: "Throw a handful of iron spikes on the ground. Mobs that walk over them get hurt and slow down.",
  level: 7,
  cost: 15,
  icon: { art16: true, glyph: [], colors: ["#7c7f8a", "#eef1f3"] },   // drawn with the bedrock-mob skill (scroll_icons_batch6)
  recipe: ["minecraft:paper", "minecraft:iron_nugget", "minecraft:iron_nugget", "minecraft:flint"],
  stats: [{ icon: "damage", value: "0.5 heart", caption: "a second" }, { icon: "time", value: "8 sec", caption: "lasts" }, { icon: "area", value: "1.5 blocks", caption: "area" }, { icon: "reach", value: "12 blocks", caption: "reach" }],
  tools: {
    bow: {
      text: "Lands where you look, up to 12 blocks away, and stays for 8 seconds. Mobs within 1.5 blocks of the middle lose half a heart a second and get Slowness II.",
      cast(ctx) {
        const spot = (far) => { const e = ctx.foe(far, 0.9); return ctx.fromImpact ? ctx.groundAt({ ...ctx.center }) : ctx.groundAt(e ? { ...e.location } : ctx.ray(far).point); };
        const { v } = ctx, at = spot(ctx.reach(12)), r = ctx.area(1.5), ticks = ctx.lasts(160), hit = ctx.ticking(), l = ctx.landLater();
        ctx.model("caltrops", at, { life: ticks / 20 + 0.3, scale: r / 1.5, yaw: ctx.now * 37 % 360 });
        ctx.sound("random.bow", ctx.center, { volume: 0.5, pitch: 0.7 });
        for (const t of [4, 6, 9]) ctx.later(t, () => ctx.sound("random.anvil_land", at, { volume: 0.18, pitch: 1.9 }));
        for (let k = 0; k < Math.max(1, Math.round(ticks / 20)); k++) ctx.later(4 + k * 20, () => {
          if (k % 2 === 0) for (let j = 0; j < 3; j++) { const a = Math.random() * 6.28; ctx.glow(v.add(at, { x: Math.cos(a) * r * 0.7, y: 0.4, z: Math.sin(a) * r * 0.7 }), "steel", { size: 0.16, life: 0.3 }); }   // a glint
          for (const e of ctx.mobsNear(at, r)) {
            hit.apply(e, { damage: 1, slow: [30, 1] }, v.sub(e.location, at), "steel"); l.land(ctx.hitEntity(e));
            ctx.burst(v.up(e.location, 0.2), "steel", { count: 5, speed: 2, size: 0.09 }); ctx.sound("random.anvil_land", e.location, { volume: 0.2, pitch: 2 });
          }
        });
        ctx.later(ticks + 5, () => l.done());
        return l.promise;
      },
    },
  },
};
