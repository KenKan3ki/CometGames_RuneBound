// Runebound Mage: a tear in the world, and it's hungry.
export default {
  id: "void_rift",
  type: "spell",
  kind: "active",
  cls: "mage",
  only: "wand",
  shapes: ["area"], does: ["damage", "hits", "radius", "reach"], noRunes: ["force", "pull", "linger", "catalyst"],   // which runes work on it (engine/runes.js)
  element: "void",
  name: "Void Rift",
  description: "Tear the air open. The rift drags in everything around it, holds it there, and then it shuts.",
  level: 47,
  cost: 60,
  twinDelay: 70,
  icon: { art16: true, glyph: [], colors: ["#2b1d3f", "#7d50d0"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:ender_pearl", "minecraft:ender_pearl", "minecraft:obsidian"],
  stats: [{ icon: "damage", value: "7 hearts", caption: "as it shuts" }, { icon: "time", value: "3 sec", caption: "lasts" }, { icon: "area", value: "8 blocks", caption: "pulls" }, { icon: "area", value: "4 blocks", caption: "shuts on" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    wand: {
      text: "Opens up to 16 blocks away, where you look. For 3 seconds, mobs within 8 blocks are dragged into it. Then it snaps shut, and everything within 4 blocks of it takes 7 hearts.",
      cast(ctx) {
        const { v } = ctx, far = ctx.reach(16), e = ctx.foe(far, 0.9), at = ctx.fromImpact ? { ...ctx.center } : ctx.groundAt(e ? { ...e.location } : ctx.ray(far).point), mid = v.up(at, 1.4), wide = ctx.area(8), r = ctx.area(4), side = v.rotY(ctx.flatDir, 90), l = ctx.landLater(), purple = [0.6, 0.3, 1], hit = ctx.sure();
        ctx.sound("mob.endermen.portal", at, { volume: 1, pitch: 0.4 }); ctx.sound("beacon.deactivate", at, { volume: 1, pitch: 0.5 });
        for (let t = 0; t < 60; t += 4) ctx.later(t + 1, () => {
          const open = Math.min(1, (t + 4) / 12);
          for (let h = -5; h <= 5; h++) {   // a tall slit, pointed at both ends
            const w = 0.45 * open * (1 - (h / 5.6) ** 2), y = h * 0.34 * open;
            ctx.glow(v.up(mid, y), "shadow", { size: 0.5 * open, life: 0.26, color: [0.02, 0, 0.05] });
            for (const s of [-1, 1]) ctx.glow(v.add(v.up(mid, y), v.scale(side, s * w)), "ender", { size: 0.2, life: 0.26, color: purple });
          }
          for (let k = 0; k < 6; k++) { const a = t * 0.4 + k * 1.05, d = wide * (0.35 + ((k * 5 + t / 4) % 6) / 9); ctx.streak(v.add(mid, { x: Math.cos(a) * d, y: 0.3 - (k % 3) * 0.5, z: Math.sin(a) * d }), v.add(mid, { x: Math.cos(a + 0.2) * d * 0.7, y: 0.1, z: Math.sin(a + 0.2) * d * 0.7 }), "ender", { step: 0.35, size: 0.14, color: purple }); }
          for (const m of ctx.mobsNear(at, wide)) {
            const d = v.sub(at, m.location), len = Math.hypot(d.x, d.z);
            ctx.push(m, len > 0.3 ? v.scale(v.flat(d), Math.min(1.3, 0.16 + len * 0.17)) : { x: 0, y: 0, z: 0 }, len > 1.5 ? 0.12 : 0);
          }
          if (t % 20 === 0) ctx.sound("mob.warden.heartbeat", at, { volume: 1, pitch: 0.6 + t / 100 });
        });
        ctx.later(63, () => {
          ctx.streak(v.up(mid, 2.4), v.up(mid, -1.3), "ender", { step: 0.12, size: 0.45, life: 0.3, color: [1, 0.9, 1] });
          ctx.burst(mid, "ender", { count: 40, speed: 8, size: 0.24, color: purple }); ctx.wave(v.up(at, 0.3), "ender", { radius: 0.4, count: 44, speed: r * 2.6, size: 0.24, life: 0.4, color: purple });
          ctx.sound("random.explode", at, { volume: 0.8, pitch: 0.7 }); ctx.sound("mob.endermen.portal", at, { volume: 1, pitch: 1.6 });
          if (ctx.near({ location: at }, 14)) ctx.shake(0.25, 0.3);
          for (const m of ctx.mobsNear(at, r)) { hit.apply(m, { damage: 14 }, v.sub(m.location, at), "void"); l.land(ctx.hitEntity(m)); }
          l.land({ point: mid, block: true }); l.done();
        });
        return l.promise;
      },
    },
  },
};
