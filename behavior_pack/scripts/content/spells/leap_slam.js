// Runebound Barbarian, basic skill: every new Barbarian gets it on the first-start screen. Easy to craft again.
// (Bedrock's applyImpulse doesn't move players, so the leap is a knockback on yourself, like the Fighter's Lunge.)
export default {
  id: "leap_slam",
  type: "spell",
  kind: "active",
  cls: "barbarian",
  only: "axe",
  shapes: ["move", "area"], does: ["damage", "hits", "radius", "reach"],   // which runes work on it (engine/runes.js)
  name: "Leap Slam",
  description: "Leap forward and smash the ground where you land. Best on Right-click.",
  cost: 10,
  twinDelay: 24,   // after the first landing
  noSplit: true,
  icon: { art16: true, glyph: [], colors: ["#8a6b45", "#c9b48a"] },   // drawn in tools/art_icons.py
  recipe: ["minecraft:paper", "minecraft:leather"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "damage" }, { icon: "time", value: "2 sec", caption: "slowed" }, { icon: "reach", value: "4 blocks", caption: "reach" }, { icon: "area", value: "3 blocks", caption: "area" }],
  tools: {
    axe: {
      text: "Leaps about 4 blocks forward. When you land, every mob within 3 blocks takes 2 hearts and gets Slowness II for 2 seconds.",
      cast(ctx) {
        const { v } = ctx, l = ctx.landLater(), dir = ctx.flatDir;
        ctx.push(ctx.player, v.scale(dir, 1.6 * (ctx.mod.rangeMult ?? 1)), 0.55);
        ctx.sound("mob.ravager.stun", ctx.player.location, { volume: 0.5, pitch: 1.4 });
        let done = false;
        const slam = () => {
          if (done) return;
          done = true;
          const at = ctx.player.location, r = ctx.area(3);
          ctx.debris(v.up(at, 0.1), "earth", { count: 14, speed: 5, size: 0.09 });
          ctx.smoke(v.up(at, 0.1), "earth", { count: 6, speed: 2.5, size: 0.22, radius: 0.6, color: [0.6, 0.52, 0.42] });
          ctx.wave(v.up(at, 0.15), "earth", { radius: 0.4, count: 24, speed: 5, size: 0.14, life: 0.4 });
          ctx.sound("random.explode", at, { volume: 0.45, pitch: 1.4 });
          ctx.shake(0.15, 0.2);
          let first;
          for (const e of ctx.mobsNear(at, r)) {
            ctx.apply(e, { damage: 4, slow: [40, 1], up: 0.25 }, v.sub(e.location, at), "steel");
            first ??= e;
          }
          l.land(ctx.hitEntity(first));
          l.done();
        };
        // slam on landing (checked each tick from the 4th), or after a second at the latest
        for (let i = 4; i <= 20; i++) ctx.later(i, () => { if (i === 20 || ctx.player.isOnGround) slam(); });
        return l.promise;
      },
    },
  },
};
