// Runebound Barbarian: the ground gives up.
export default {
  id: "split_the_earth",
  type: "spell",
  kind: "active",
  cls: "barbarian",
  only: "axe",
  shapes: ["area"], does: ["damage", "hits", "reach"], noRunes: ["linger", "twin"],   // which runes work on it (engine/runes.js)
  name: "Split the Earth",
  description: "Bring your axe down so hard that the ground tears open in front of you. The crack throws everything on it into the air. No block breaks.",
  level: 47,
  cost: 60,
  icon: { art16: true, glyph: [], colors: ["#94612f", "#63352c"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:cobbled_deepslate", "minecraft:cobbled_deepslate", "minecraft:iron_ingot"],
  stats: [{ icon: "damage", value: "5 hearts", caption: "damage" }, { icon: "time", value: "3 sec", caption: "slowed" }, { icon: "reach", value: "16 blocks", caption: "reach" }, { icon: "area", value: "4 blocks", caption: "wide" }],
  tools: {
    axe: {
      text: "The crack runs 16 blocks forward and is about 4 blocks wide. Every mob on it takes 5 hearts, is thrown up, and has Slowness II for 3 seconds.",
      cast(ctx) {
        const { v } = ctx, me = { ...ctx.here }, dir = v.flat(ctx.aimed(ctx.reach(16))), side = v.rotY(dir, 90), far = Math.min(ctx.reach(16), (ctx.wall(ctx.reach(16), v.up(me, 1.7), dir)?.dist ?? 99) + 0.3), met = new Set(), l = ctx.landLater(), steps = Math.max(1, Math.ceil(far / 1.6));
        ctx.slash("steel", "chop", 4);
        ctx.sound("random.explode", me, { volume: 1, pitch: 0.6 }); ctx.sound("mace.heavy_smash_ground", me, { volume: 1, pitch: 0.7 });
        ctx.shake(0.3, 0.5);
        for (let k = 1; k <= steps; k++) ctx.later(k, () => {
          const d = Math.min(far, k * 1.6), at = ctx.groundAt(v.up(v.add(v.add(me, v.scale(dir, d)), v.scale(side, k % 2 ? 0.35 : -0.35)), 1.2));
          if (k % 3 === 0) ctx.spike(v.add(at, v.scale(side, k % 2 ? 1.3 : -1.3)), "stone");
          for (let j = 0; j < 4; j++) ctx.later(j * 9, () => ctx.glow(v.up(at, 0.08), "shadow", { size: 0.7, life: 0.55, color: [0.05, 0.03, 0.02] }));   // the crack stays black for a moment
          ctx.debris(v.up(at, 0.2), "earth", { count: 12, speed: 7, size: 0.12 }); ctx.smoke(v.up(at, 0.3), "earth", { count: 3, speed: 2, size: 0.34, radius: 0.8, color: [0.55, 0.45, 0.34] });
          if (k % 2) ctx.sound("dig.stone", at, { volume: 1, pitch: 0.6 });
          for (const e of ctx.mobsNear(at, 4)) {
            if (met.has(e.id)) continue;
            const q = v.sub(e.location, me), along = q.x * dir.x + q.z * dir.z, off = Math.abs(q.x * side.x + q.z * side.z);
            if (along < -0.5 || along > d + 1 || along > far + 0.5 || off > 2.2 || Math.abs(q.y) > 4) continue;
            met.add(e.id); ctx.apply(e, { damage: 10, up: 0.95, knock: 0.2, slow: [60, 1] }, dir, "earth"); l.land(ctx.hitEntity(e));
          }
          if (k === steps) l.done();
        });
        return l.promise;
      },
    },
  },
};
