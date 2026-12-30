// Runebound Vanguard, basic skill: every new Vanguard gets it on the first-start screen. Easy to craft again.
// Leap at the mob you look at, slam down beside it and taunt everything around (Rogues will hit taunted mobs
// harder). Played alone, the slam deals damage, since there's no one to pull mobs away from.
export default {
  id: "engage_leap",
  type: "spell",
  kind: "active",
  cls: "vanguard",
  only: "mace",
  shapes: ["move", "area"], does: ["damage", "hits", "radius", "reach"],   // which runes work on it (engine/runes.js)
  name: "Engage Leap",
  description: "Leap at the mob you look at and slam down. The mobs where you land are taunted. Best on Right-click.",
  cost: 10,
  twinDelay: 28,   // after the first landing
  noSplit: true,
  icon: { art16: true, glyph: [], colors: ["#8d97a1", "#c4cbd2"] },   // drawn in tools/art_icons.py
  recipe: ["minecraft:paper", "minecraft:iron_nugget"],
  stats: [{ icon: "damage", value: "1.5 hearts", caption: "damage" }, { icon: "time", value: "10 sec", caption: "taunted" }, { icon: "reach", value: "10 blocks", caption: "reach" }, { icon: "area", value: "3 blocks", caption: "area" }],
  tools: {
    mace: {
      text: "Leaps at the mob you look at (up to 10 blocks away). When you land, mobs within 3 blocks take 1.5 hearts and are taunted for 10 seconds, so they come after you.",
      cast(ctx) {
        const { v } = ctx, l = ctx.landLater(), me = ctx.player.location;
        const target = ctx.nearestInFront(10 * (ctx.mod.rangeMult ?? 1), 0.75);
        const to = target ? v.sub(target.location, me) : v.scale(ctx.flatDir, 5);
        const dist = Math.hypot(to.x, to.z), dir = dist > 0.1 ? v.norm(v.flat(to)) : ctx.flatDir;
        ctx.push(ctx.player, v.scale(dir, Math.min(2.4, 0.35 + dist * 0.24)), 0.5);
        ctx.sound("mob.irongolem.throw", me, { volume: 0.7, pitch: 1.2 });
        let done = false;
        const slam = () => {
          if (done) return;
          done = true;
          const at = ctx.player.location, r = ctx.area(3);
          ctx.wave(v.up(at, 0.15), "steel", { radius: 0.4, count: 26, speed: 5, size: 0.14, life: 0.4 });
          ctx.debris(v.up(at, 0.1), "earth", { count: 10, speed: 4, size: 0.08 });
          ctx.sound("random.anvil_land", at, { volume: 0.4, pitch: 1.3 });
          ctx.shake(0.12, 0.2);
          let first;
          for (const e of ctx.mobsNear(at, r)) {
            ctx.apply(e, { damage: 3, knock: 0.2 }, v.sub(e.location, at), "steel");
            ctx.taunt(e, 200);
            first ??= e;
          }
          l.land(ctx.hitEntity(first));
          l.done();
        };
        for (let i = 4; i <= 24; i++) ctx.later(i, () => { if (i === 24 || ctx.player.isOnGround) slam(); });
        return l.promise;
      },
    },
  },
};
