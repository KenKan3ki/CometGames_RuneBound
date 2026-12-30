// Runebound Necromancer: don't breathe in.
export default {
  id: "plague_wind",
  type: "spell",
  kind: "active",
  cls: "necromancer",
  only: "scythe",
  shapes: ["area"], does: ["damage", "hits", "reach"], noRunes: ["linger", "blight"],   // which runes work on it (engine/runes.js)
  subText: ["does half the damage", "leaves a curse half as long that pays half the souls"],
  element: "shadow",
  name: "Plague Wind",
  description: "Swing your scythe, and a wall of sick air rolls away from you. It hurts whatever it touches, and leaves a curse on it.",
  level: 44,
  cost: 8,
  icon: { art16: true, glyph: [], colors: ["#55a036", "#2b1d3f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:rotten_flesh", "minecraft:fermented_spider_eye"],
  stats: [{ icon: "damage", value: "3 hearts", caption: "damage" }, { icon: "time", value: "8 sec", caption: "cursed" }, { icon: "reach", value: "14 blocks", caption: "reach" }, { icon: "area", value: "5 blocks", caption: "wide" }],
  tools: {
    scythe: {
      text: "The wind rolls 14 blocks forward and is 5 blocks wide. Every mob in it takes 3 hearts and is cursed for 8 seconds: it takes 50% more damage from you and your risen, gets Weakness, and gives 3 more souls if it dies.",
      cast(ctx) {
        const { v } = ctx, me = { ...ctx.here }, dir = v.flat(ctx.aimed(ctx.reach(14))), side = v.rotY(dir, 90), far = Math.min(ctx.reach(14), (ctx.wall(ctx.reach(14), v.up(me, 1.7), dir)?.dist ?? 99) + 0.3), met = new Set(), l = ctx.landLater(), steps = Math.max(1, Math.ceil(far)), sick = [0.42, 0.55, 0.16];
        ctx.slash("poison", "sweep", 4);
        ctx.sound("mob.phantom.swoop", me, { volume: 1, pitch: 0.5 }); ctx.sound("mob.zombie.unfect", me, { volume: 0.4, pitch: 0.6 });
        for (let k = 1; k <= steps; k++) ctx.later(k, () => {
          const d = Math.min(far, k), mid = ctx.groundAt(v.up(v.add(me, v.scale(dir, d)), 1.2));
          for (let j = -2; j <= 2; j++) { const at = v.add(mid, v.scale(side, j * 1.1)); ctx.smoke(v.up(at, 0.5 + (Math.abs(j) % 2) * 0.7), "poison", { count: 2, speed: 0.7, size: 0.55, radius: 0.4, life: 0.8, color: j % 2 ? sick : [0.25, 0.3, 0.14] }); if ((k + j) % 3 === 0) ctx.glow(v.up(at, 1.5), "poison", { size: 0.2, life: 0.5 }); }
          for (const e of ctx.mobsNear(mid, 3.8)) {
            if (met.has(e.id)) continue;
            const q = v.sub(e.location, me), along = q.x * dir.x + q.z * dir.z, off = Math.abs(q.x * side.x + q.z * side.z);
            if (along < -0.3 || along > d + 0.8 || off > 2.7 || Math.abs(q.y) > 4) continue;
            met.add(e.id); ctx.apply(e, { damage: 6, knock: 0.25 }, dir, "shadow");
            if (e.isValid) { ctx.curse(e, ctx.lasts(160)); ctx.effect(e, "weakness", 160, 0); ctx.wave(v.up(e.location, 1), "void", { radius: 0.6, count: 20, speed: 1.5, size: 0.15, life: 0.7 }); for (let t = 1; t <= 7; t++) ctx.later(t * 20, () => { if (e.isValid) ctx.rise(e.location, "void", { count: 4, radius: 0.5, size: 0.12, life: 0.6 }); }); }
            l.land(ctx.hitEntity(e));
          }
          if (k === steps) { if (met.size) ctx.notify(`§2${met.size} cursed`, 30); l.done(); }
        });
        return l.promise;
      },
    },
  },
};
