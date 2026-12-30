// Runebound Necromancer: they back away from you.
export default {
  id: "dread",
  type: "spell",
  kind: "hybrid",
  cls: "necromancer",
  only: "scythe",
  shapes: ["area"], does: ["hits", "radius", "lasts"], noRunes: ["force", "pull"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Dread",
  description: "Let them see what follows you. The mobs near you back away, and their hits lose their strength.",
  level: 21,
  cost: 3,
  charge: 4,
  canCast: (ctx) => (ctx.pressed || !ctx.running("dread") ? undefined : "~still afraid"),
  icon: { art16: true, glyph: [], colors: ["#7d50d0", "#2b1d3f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:soul_sand"],
  stats: [{ icon: "time", value: "4 sec", caption: "lasts" }, { icon: "area", value: "6 blocks", caption: "area" }],
  tools: {
    scythe: {
      text: "For 4 seconds, mobs within 6 blocks of you are driven back, again and again, and have Weakness.",
      cast(ctx) {
        const { v } = ctx, r = ctx.area(6), first = ctx.mobsNear(ctx.here, r)[0], dark = [0.3, 0.14, 0.42];
        ctx.sound("mob.phantom.idle", ctx.here, { volume: 1, pitch: 0.5 });
        ctx.sound("ambient.soulsand_valley.mood", ctx.here, { volume: 1, pitch: 0.8 });
        for (let t = 0; t < 12; t += 2) ctx.later(t + 1, () => { const c = v.add(v.up(ctx.player.location, 2.7 + t * 0.06), v.scale(ctx.flatDir, 0.2)), side = v.rotY(ctx.flatDir, 90); for (const [x, y, s] of [[-0.45, 0.25, 0.3], [0.45, 0.25, 0.3], [0, -0.45, 0.42], [-0.18, -0.38, 0.3], [0.18, -0.38, 0.3]]) ctx.glow(v.add(v.add(c, v.scale(side, x)), { x: 0, y, z: 0 }), "void", { size: s, life: 0.2 }); ctx.smoke(c, "shadow", { count: 4, speed: 0.6, size: 0.4, radius: 0.6, color: dark }); });   // a screaming face over you
        ctx.during("dread", ctx.lasts(80), 10, (k) => {
          const me = ctx.player.location;
          if (k % 2 === 0) ctx.wave(v.up(me, 0.3), "shadow", { radius: 0.8, count: 28, speed: r * 1.5, size: 0.2, life: 0.55, color: dark });
          for (const e of ctx.mobsNear(me, r)) {
            const d = v.sub(e.location, me), far = Math.hypot(d.x, d.z);
            if (k % 2 === 0) ctx.apply(e, { effects: [["weakness", 40, 0]] }, d, "shadow");
            ctx.push(e, v.scale(far > 0.1 ? v.flat(d) : ctx.flatDir, 0.35 + (1 - far / r) * 0.6), 0.1);
          }
        });
        return ctx.hitEntity(first) ?? { point: v.up(ctx.player.location, 1) };
      },
    },
  },
};
