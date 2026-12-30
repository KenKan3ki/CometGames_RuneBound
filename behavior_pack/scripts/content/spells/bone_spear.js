// Runebound Necromancer: a spear of bone that goes through every mob in a line.
export default {
  id: "bone_spear",
  type: "spell",
  kind: "active",
  cls: "necromancer",
  only: "scythe",
  shapes: ["shot"], does: ["damage", "hits", "reach"], noRunes: ["pierce"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Bone Spear",
  description: "Throw a spear of bone straight ahead. It goes through every mob in its way and slows them.",
  level: 4,
  cost: 2,
  icon: { art16: true, glyph: [], colors: ["#e0d3b4", "#58d2cc"] },
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:bone"],
  stats: [{ icon: "damage", value: "3 hearts", caption: "damage" }, { icon: "time", value: "3 sec", caption: "slowed" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    scythe: {
      text: "Flies 16 blocks in a straight line and stops at walls. Every mob on the way takes 3 hearts and gets Slowness II for 3 seconds.",
      cast(ctx) {
        const { v } = ctx, hitIds = new Set(), hit = [];
        let from = ctx.origin, dir = ctx.aimed(ctx.reach(16)), left = ctx.reach(16), end = from;
        // one straight flight, and one more after each bounce (Ricochet rune)
        for (let leg = 0; leg <= (ctx.mod.bounces ?? 0) && left > 1; leg++) {
          const stop = ctx.wall(left, from, dir), wall = stop?.dist ?? left;
          for (let d = leg ? 0.2 : 1; d <= wall; d += 0.8) {
            for (const e of ctx.mobsNear(v.up(v.add(from, v.scale(dir, d)), -0.9), 1.3)) {
              if (hitIds.has(e.id)) continue;
              hitIds.add(e.id); hit.push(e);
              ctx.apply(e, { damage: 6, slow: [60, 1], knock: 0.2 }, dir, "shadow");
              if (hit.length === 1) ctx.forkFrom(e, dir, 6, "shadow");
            }
          }
          end = v.add(from, v.scale(dir, wall));
          ctx.streak(v.add(from, v.scale(dir, leg ? 0 : 0.8)), end, "bone", { step: 0.25, size: 0.16 });
          const n = { Up: { x: 0, y: 1, z: 0 }, Down: { x: 0, y: -1, z: 0 }, North: { x: 0, y: 0, z: -1 }, South: { x: 0, y: 0, z: 1 }, East: { x: 1, y: 0, z: 0 }, West: { x: -1, y: 0, z: 0 } }[stop?.face];
          if (!n) break;
          left -= wall;
          dir = v.sub(dir, v.scale(n, 2 * v.dot(dir, n)));
          from = v.add(end, v.scale(n, 0.2));
          if (leg < (ctx.mod.bounces ?? 0)) ctx.sound("random.click", end);
        }
        ctx.sound("mob.skeleton.hurt", ctx.origin, { volume: 0.9, pitch: 0.6 });
        ctx.sound("random.bow", ctx.origin, { volume: 0.8, pitch: 0.5 });
        return hit.length ? { entity: hit[0], point: ctx.v.up(hit[0].location, 1) } : { point: end };
      },
    },
  },
};
