// Runebound Necromancer: a graveyard fence.
export default {
  id: "bone_wall",
  type: "spell",
  kind: "active",
  cls: "necromancer",
  only: "scythe",
  shapes: ["area"], does: ["hits", "lasts", "reach"], noRunes: ["linger", "pull", "force"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Bone Wall",
  description: "Pull a wall of bones out of the ground in front of you. The living don't get through it.",
  level: 31,
  cost: 5,
  icon: { art16: true, glyph: [], colors: ["#efe6cf", "#94612f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch6)
  recipe: ["minecraft:paper", "minecraft:bone_block", "minecraft:bone"],
  stats: [{ icon: "time", value: "8 sec", caption: "lasts" }, { icon: "area", value: "7 blocks", caption: "wide" }, { icon: "reach", value: "5 blocks", caption: "in front" }],
  tools: {
    scythe: {
      text: "A wall 7 blocks wide stands in front of the spot you look at, up to 5 blocks away, for 8 seconds. Mobs on both sides are thrown back when they touch it. You, your party and your risen walk through. It places no blocks, and big bosses break through.",
      cast(ctx) {
        const { v } = ctx, dir = ctx.flatDir, side = { x: -dir.z, y: 0, z: dir.x }, far = ctx.reach(5), aim = ctx.ray(far + 2).point, d0 = v.dot(v.sub(aim, ctx.here), dir);
        const at = ctx.groundAt(ctx.fromImpact ? { ...ctx.center } : v.add(ctx.here, v.scale(dir, Math.max(1.6, Math.min(far, d0 - 0.8))))), ticks = ctx.lasts(160), half = 3.5, met = new Map();
        let first;
        ctx.plant("bones", "bone_wall", at, ctx.running("bones") + ticks, { dir });
        ctx.sound("mob.skeleton.hurt", at, { volume: 1, pitch: 0.5 }); ctx.sound("dig.soul_sand", at, { volume: 1, pitch: 0.6 });
        for (let k = 0; k < 7; k++) ctx.later(1 + Math.abs(k - 3), () => ctx.debris(v.add(at, v.scale(side, k - 3)), "earth", { count: 7, speed: 3.5 }));
        const guard = () => {
          for (const e of ctx.mobsNear(at, half + 1.5)) {
            const d = v.sub(e.location, at), deep = v.dot(d, dir), wide = v.dot(d, side);
            if (Math.abs(wide) > half + 0.3 || Math.abs(d.y) > 2.4 || ctx.isBoss(e)) continue;
            const from = met.get(e.id) ?? (deep < 0 ? -1 : 1);   // the side it came from
            if (deep * from > 0.95) { met.set(e.id, from); continue; }
            const out = v.scale(dir, from);
            if (!met.has(e.id) || !guard.hit.has(e.id)) { guard.hit.add(e.id); met.set(e.id, from); ctx.apply(e, {}, out, "shadow"); }
            ctx.keepOut(e, out, 0.95 - deep * from); first ??= e;
            ctx.glow(v.add(at, v.add(v.scale(side, wide), { x: 0, y: 1, z: 0 })), "earth", { size: 0.2, life: 0.25, color: [0.93, 0.9, 0.78], shape: "chip" });
          }
        };
        guard.hit = new Set();
        const near = ctx.mobsNear(at, half)[0];
        ctx.during("bones", ticks, 3, guard);
        return ctx.hitEntity(near) ?? { point: v.up(at, 1) };
      },
    },
  },
};
