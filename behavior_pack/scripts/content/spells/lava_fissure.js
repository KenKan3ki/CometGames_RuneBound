// Runebound Mage: the ground opens, and it's hot down there.
export default {
  id: "lava_fissure",
  type: "spell",
  kind: "active",
  cls: "mage",
  only: "wand",
  shapes: ["area"], does: ["damage", "hits", "lasts", "reach"], noRunes: ["linger", "ignite"],   // which runes work on it (engine/runes.js)
  element: "fire",
  name: "Lava Fissure",
  description: "The ground cracks open in front of you and glows. Whatever stands on the crack burns. No real lava is placed, and no block breaks.",
  level: 41,
  cost: 55,
  icon: { art16: true, glyph: [], colors: ["#2b1d16", "#f0821e"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:magma_block", "minecraft:blaze_powder"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "a second" }, { icon: "time", value: "5 sec", caption: "lasts" }, { icon: "area", value: "2 blocks", caption: "wide" }, { icon: "reach", value: "14 blocks", caption: "reach" }],
  tools: {
    wand: {
      text: "The crack is 14 blocks long and 2 wide, and stays open for 5 seconds. Mobs on it take 2 hearts a second and burn.",
      cast(ctx) {
        const { v } = ctx, dir = v.flat(ctx.aimed(ctx.reach(14))), me = ctx.fromImpact ? v.add(ctx.center, v.scale(dir, -1)) : ctx.here, side = v.rotY(dir, 90), far = Math.min(ctx.reach(14), (ctx.wall(ctx.reach(14), v.up(me, 1.7), dir)?.dist ?? 99) + 0.3), hit = ctx.ticking(), l = ctx.landLater(), open = ctx.lasts(100), met = new Set(), n = Math.max(2, Math.round(far));
        const spots = []; for (let k = 1; k <= n; k++) spots.push(ctx.groundAt(v.up(v.add(v.add(me, v.scale(dir, k)), v.scale(side, k % 2 ? 0.22 : -0.22)), 1.2)));
        ctx.sound("random.explode", me, { volume: 0.6, pitch: 0.6 }); ctx.sound("liquid.lava", me, { volume: 1, pitch: 0.7 });
        ctx.shake(0.18, 0.4);
        spots.forEach((s, k) => ctx.later(Math.floor(k / 2), () => { ctx.debris(v.up(s, 0.1), "earth", { count: 6, speed: 4, size: 0.1, color: [0.25, 0.18, 0.16] }); ctx.burst(v.up(s, 0.2), "fire", { count: 6, speed: 3, size: 0.17 }); }));
        for (let t = 0; t < open; t += 10) ctx.later(8 + t, () => {
          spots.forEach((s, k) => { ctx.glow(v.up(s, 0.08), "fire", { size: 0.5, life: 0.62, color: [1, 0.42, 0.08] }); if ((k + t / 10) % 3 === 0) ctx.rise(s, "fire", { count: 3, radius: 0.3, size: 0.15, life: 0.6 }); if ((k * 7 + t / 10) % 9 === 0) ctx.burst(v.up(s, 0.2), "fire", { count: 5, speed: 3, size: 0.13, gravity: -8 }); });
          if (t % 30 === 0) ctx.sound("liquid.lavapop", spots[Math.floor(n / 2)], { volume: 1, pitch: 0.8 });
          for (const e of ctx.mobsNear(v.add(me, v.scale(dir, far / 2)), far / 2 + 2)) {
            const d = v.sub(e.location, me), along = d.x * dir.x + d.z * dir.z, off = Math.abs(d.x * side.x + d.z * side.z);
            if (along < 0.2 || along > far + 0.5 || off > 1.3 || Math.abs(d.y) > 3) continue;
            (met.has(e.id) ? hit : ctx).apply(e, { damage: 2, burn: 3 }, dir, "fire"); met.add(e.id);
            l.land(ctx.hitEntity(e));
          }
        });
        ctx.later(open + 8, () => { l.land({ point: spots[0], block: true }); l.done(); });
        return l.promise;
      },
    },
  },
};
