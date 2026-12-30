// Runebound Ranger: arrows fall from the sky where you aim.
export default {
  id: "rain_of_arrows",
  type: "spell",
  kind: "active",
  cls: "ranger",
  only: "bow",
  shapes: ["area"], does: ["damage", "hits", "radius", "reach"],   // which runes work on it (engine/runes.js)
  name: "Rain of Arrows",
  description: "Mark a spot, and arrows rain down on it for 2 seconds.",
  level: 8,
  cost: 40,
  twinDelay: 42,   // the Twin rune waits for the first rain to end
  icon: { art16: true, glyph: [], colors: ["#8a6b45", "#9aa6b2"] },
  recipe: ["minecraft:paper", "minecraft:arrow", "minecraft:feather", "minecraft:string"],
  stats: [{ icon: "damage", value: "20", caption: "arrows" }, { icon: "time", value: "2 sec", caption: "lasts" }, { icon: "reach", value: "32 blocks", caption: "reach" }, { icon: "area", value: "7 blocks", caption: "wide" }],
  tools: {
    bow: {
      text: "Aim at a spot up to 32 blocks away. 20 arrows fall over 2 seconds on a circle 7 blocks wide, some of them right on the mobs in it. Each one hits like a normal arrow.",
      cast(ctx) {
        const { v } = ctx, l = ctx.landLater(), hit = ctx.fromImpact ? { point: ctx.center } : ctx.ray(ctx.reach(32)), at = hit.point, r = ctx.area(3.5);
        ctx.ring("minecraft:villager_happy", v.up(at, 0.2), r, 20);
        ctx.sound("random.bow", ctx.center, { volume: 1, pitch: 0.8 });
        for (let k = 0; k < 20; k++) ctx.later(6 + k * 2, () => {
          const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * r;
          let from = { x: at.x + Math.cos(a) * d, y: at.y + 14, z: at.z + Math.sin(a) * d };
          // one arrow in five comes down on a mob in the circle, each in turn: at random, 20 arrows on so much ground mostly miss
          const under = k % 5 === 0 ? ctx.mobsNear(at, r) : [], e = under[(k / 5) % (under.length || 1)];
          if (e) { let go = { x: 0, z: 0 }; try { go = e.getVelocity(); } catch { /* it stands still */ } from = { x: e.location.x + go.x * 7, y: e.location.y + 14, z: e.location.z + go.z * 7 }; }   // where it will be when the arrow lands
          ctx.shootArrow({ from, dir: { x: 0, y: -1, z: 0 }, speed: 1.8, straight: true, full: 3.6, onMob(e) { l.land(ctx.hitEntity(e)); } });
          if (k % 4 === 0) ctx.sound("random.bow", from, { volume: 0.4, pitch: 1.4 });
        });
        ctx.later(70, () => l.done());
        return l.promise;
      },
    },
  },
};
