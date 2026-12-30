// Runebound Mage: a black hole that pulls every mob into one spot.
export default {
  id: "gravity_well",
  type: "spell",
  kind: "active",
  cls: "mage",
  only: "wand",
  shapes: ["area"], does: ["hits", "radius", "lasts", "reach"], noRunes: ["force", "catalyst"],   // which runes work on it (engine/runes.js)
  element: "void",
  name: "Gravity Well",
  description: "Open a small black hole. It pulls every mob around it into one spot and holds them there, ready for your next spell.",
  level: 21,
  cost: 28,
  icon: { art16: true, glyph: [], colors: ["#2b1d3f", "#7d50d0"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:ender_pearl", "minecraft:obsidian"],
  stats: [{ icon: "time", value: "2 sec", caption: "lasts" }, { icon: "area", value: "6 blocks", caption: "area" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    wand: {
      text: "Opens up to 16 blocks away, where you look. Mobs within 6 blocks are pulled into its middle for 2 seconds.",
      cast(ctx) {
        const { v } = ctx, far = ctx.reach(16), e = ctx.foe(far, 0.9), at = ctx.fromImpact ? { ...ctx.center } : ctx.groundAt(e ? { ...e.location } : ctx.ray(far).point);
        const mid = v.up(at, 1), r = ctx.area(6), end = ctx.lasts(40), first = ctx.mobsNear(at, r)[0];
        ctx.sound("beacon.deactivate", at, { volume: 1, pitch: 0.6 });
        ctx.sound("mob.endermen.portal", at, { volume: 0.6, pitch: 0.5 });
        const orb = ctx.model("void_orb", mid, { scale: 1.6 });
        for (let t = 0; t < end; t += 4) ctx.later(t + 1, () => {
          for (let k = 0; k < 7; k++) { const a = t * 0.35 + k * 0.9, d = r * (0.25 + ((k * 3 + t / 4) % 7) / 8); ctx.streak(v.add(mid, { x: Math.cos(a) * d, y: 0.2, z: Math.sin(a) * d }), v.add(mid, { x: Math.cos(a + 0.35) * d * 0.72, y: 0.1, z: Math.sin(a + 0.35) * d * 0.72 }), "void", { step: 0.3, size: 0.14 }); }
          for (const m of ctx.mobsNear(at, r)) {
            const d = v.sub(at, m.location), len = Math.hypot(d.x, d.z);
            if (t === 0) ctx.apply(m, {}, v.scale(d, -1), "void");
            ctx.push(m, len > 0.3 ? v.scale(v.flat(d), Math.min(1.1, 0.12 + len * 0.16)) : { x: 0, y: 0, z: 0 }, len > 1.5 ? 0.12 : 0);
          }
        });
        ctx.later(end + 2, () => { orb?.remove(); ctx.burst(mid, "void", { count: 26, speed: 5, size: 0.18 }); ctx.sound("random.explode", at, { volume: 0.3, pitch: 1.7 }); });
        return ctx.hitEntity(first) ?? { point: mid };
      },
    },
  },
};
