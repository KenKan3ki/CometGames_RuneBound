// Runebound Ranger: nine arrows in a row, and nobody crosses.
export default {
  id: "arrow_fence",
  type: "spell",
  kind: "active",
  cls: "ranger",
  only: "bow",
  shapes: ["area"], does: ["damage", "hits", "lasts", "reach"], noRunes: ["linger"],   // which runes work on it (engine/runes.js)
  name: "Arrow Fence",
  description: "Send a row of arrows into the ground across the way. Whatever crosses the row gets stuck by one.",
  level: 29,
  cost: 30,
  icon: { art16: true, glyph: [], colors: ["#94612f", "#eef1f3"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:arrow", "minecraft:arrow", "minecraft:arrow"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "damage" }, { icon: "time", value: "8 seconds", caption: "lasts" }, { icon: "time", value: "2 sec", caption: "slowed" }, { icon: "area", value: "8 blocks", caption: "wide" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    bow: {
      text: "Nine arrows land in a row 8 blocks wide, up to 16 blocks away, and stay for 8 seconds. A mob that touches the row takes 2 hearts and gets Slowness III for 2 seconds, once a second.",
      cast(ctx) {
        const { v } = ctx, far = ctx.reach(16), mob = ctx.foe(far, 0.9), at = ctx.groundAt(ctx.fromImpact ? { ...ctx.center } : mob ? { ...mob.location } : ctx.ray(far).point), side = v.rotY(ctx.flatDir, 90), end = ctx.lasts(160), hit = ctx.ticking(), last = new Map(), l = ctx.landLater();
        const spots = []; for (let k = -4; k <= 4; k++) spots.push(ctx.groundAt(v.add(at, v.scale(side, k))));
        ctx.sound("random.bow", ctx.center, { volume: 1, pitch: 0.8 });
        spots.forEach((s, k) => ctx.later(4 + Math.abs(k - 4), () => {
          ctx.streak(v.add(s, { x: 0, y: 4, z: 0 }), v.up(s, 0.3), "steel", { step: 0.5, size: 0.12 });
          ctx.sound("random.bowhit", s, { volume: 0.7, pitch: 1.1 });
          const a = ctx.model("dart", v.up(s, 0.45), { dir: { x: 0.12, y: -1, z: 0.05 }, scale: 1.5 });
          ctx.later(end, () => a?.remove());
        }));
        for (let t = 6; t < end + 6; t += 4) ctx.later(t, () => {
          if (t % 12 === 6) for (const s of spots) ctx.glow(v.up(s, 0.75), "steel", { size: 0.13, life: 0.65, color: [0.95, 0.95, 0.9] });   // the feathers
          for (const e of ctx.mobsNear(at, 5.2)) {
            const d = v.sub(e.location, at), f = ctx.flatDir;
            if (Math.abs(d.x * f.x + d.z * f.z) > 0.9 || Math.abs(d.y) > 2 || ctx.now - (last.get(e.id) ?? -99) < 20) continue;
            last.set(e.id, ctx.now);
            hit.apply(e, { damage: 4, slow: [40, 2] }, f, "steel");
            ctx.burst(v.up(e.location, 0.7), "steel", { count: 8, speed: 2.5, size: 0.12 });
            ctx.sound("random.bowhit", e.location, { volume: 0.7, pitch: 0.8 });
            l.land(ctx.hitEntity(e));
          }
        });
        ctx.later(14, () => { l.land({ point: at, block: true }); l.done(); });
        return l.promise;
      },
    },
  },
};
