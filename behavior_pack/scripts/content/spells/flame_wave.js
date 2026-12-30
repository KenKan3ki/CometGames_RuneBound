// Runebound Mage: a wall of fire that rolls forward.
export default {
  id: "flame_wave",
  type: "spell",
  kind: "active",
  cls: "mage",
  only: "wand",
  shapes: ["area"], does: ["damage", "hits", "reach"], noRunes: ["ignite"],   // which runes work on it (engine/runes.js)
  element: "fire",
  name: "Flame Wave",
  description: "A wall of fire as high as you are rolls forward and burns every mob in its way.",
  level: 24,
  cost: 26,
  icon: { art16: true, glyph: [], colors: ["#f0821e", "#ffd64f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:blaze_powder", "minecraft:blaze_powder"],
  stats: [{ icon: "damage", value: "3 hearts", caption: "damage" }, { icon: "time", value: "5 sec", caption: "burning" }, { icon: "area", value: "5 blocks", caption: "wide" }, { icon: "reach", value: "10 blocks", caption: "reach" }],
  tools: {
    wand: {
      text: "The wall is 5 blocks wide and rolls 10 blocks forward. Every mob it passes takes 3 hearts and burns for 5 seconds. It sets no blocks on fire.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, dir = v.flat(ctx.aimed(ctx.reach(10))), side = v.rotY(dir, 90), far = Math.min(ctx.reach(10), (ctx.wall(ctx.reach(10), v.up(me, 0.8), dir)?.dist ?? 99) + 0.5), l = ctx.landLater(), met = new Set();
        ctx.sound("mob.ghast.fireball", me, { volume: 0.8, pitch: 0.7 });
        ctx.sound("fire.ignite", me, { volume: 1, pitch: 0.6 });
        const steps = Math.max(1, Math.round(far / 0.8));
        for (let t = 1; t <= steps; t++) ctx.later(t, () => {
          const at = ctx.groundAt(v.add(me, v.scale(dir, t * 0.8)));
          for (let k = -2; k <= 2; k++) { const p = v.add(at, v.scale(side, k)); ctx.glow(v.up(p, 0.4), "fire", { size: 0.42, life: 0.35 }); ctx.glow(v.up(p, 1.1 + ((t + k) % 2 ? 0.25 : 0)), "fire", { size: 0.3, life: 0.3 }); if (t % 2) ctx.rise(p, "fire", { count: 3, radius: 0.4, size: 0.14, life: 0.5 }); }
          for (const e of ctx.mobsNear(at, 3.2)) {
            const d = v.sub(e.location, at);
            if (met.has(e.id) || Math.abs(d.x * dir.x + d.z * dir.z) > 1.3 || Math.abs(d.x * side.x + d.z * side.z) > 2.9) continue;
            met.add(e.id);
            ctx.apply(e, { damage: 6, burn: 5, knock: 0.25 }, dir, "fire");
            l.land(ctx.hitEntity(e));
          }
          if (t % 4 === 0) ctx.sound("mob.blaze.shoot", at, { volume: 0.3, pitch: 0.7 });
          if (t === steps) l.done();
        });
        return l.promise;
      },
    },
  },
};
