// Runebound Vanguard: jump to a friend and shield you both.
export default {
  id: "interpose",
  type: "spell",
  kind: "active",
  cls: "vanguard",
  only: "mace",
  shapes: ["move", "aid"], does: ["reach", "lasts"],   // which runes work on it (engine/runes.js)
  subAt: "spot",
  name: "Interpose",
  description: "Leap to the party member you look at, and you both get extra hearts. If nobody is there, you leap at a mob, get the hearts yourself and taunt it.",
  level: 10,
  cost: 15,
  twinDelay: 28,
  noSplit: true,
  icon: { art16: true, glyph: [], colors: ["#3a76d0", "#ffd64f"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:white_wool", "minecraft:iron_nugget"],
  stats: [{ icon: "heal", value: "4 hearts", caption: "shield" }, { icon: "time", value: "8 sec", caption: "lasts" }, { icon: "reach", value: "12 blocks", caption: "reach" }],
  tools: {
    mace: {
      text: "Leaps up to 12 blocks. You and they get 4 extra hearts (Absorption II) for 8 seconds. A mob you leap at instead is taunted for 10 seconds.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location, far = ctx.reach(12);
        const aimed = ctx.playersNear(me, far).filter((p) => p.id !== ctx.player.id && v.dot(v.norm(v.sub(v.up(p.location, 1), ctx.origin)), ctx.dir) > 0.7).sort((a, b) => v.dist(a.location, me) - v.dist(b.location, me));
        const friend = aimed[0], to = friend ?? ctx.foe(far, 0.75), d = to ? v.sub(to.location, me) : v.scale(ctx.flatDir, 5), dist = Math.hypot(d.x, d.z);
        if (dist > 1.8) ctx.push(ctx.player, v.scale(v.flat(d), Math.min(2.6, 0.3 + dist * 0.22)), 0.42);
        ctx.sound("mob.irongolem.throw", me, { volume: 0.7, pitch: 1.4 });
        const cover = (p) => {
          ctx.effect(p, "absorption", 160, 1);
          for (let k = 0; k < 3; k++) ctx.later(k * 3 + 4, () => { if (p.isValid) ctx.wave(v.up(p.location, 0.3 + k * 0.6), "gold", { radius: 0.9, count: 18, speed: 0.3, size: 0.14, life: 0.5 }); });
        };
        cover(ctx.player);
        if (friend) { cover(friend); ctx.streak(v.up(me, 1), v.up(friend.location, 1), "gold", { step: 0.4, size: 0.12 }); }
        else if (to) ctx.taunt(to, 200);
        ctx.later(5, () => ctx.sound("item.shield.block", ctx.player.location, { volume: 1, pitch: 0.9 }));
        return friend || !to ? { point: v.up(me, 1) } : ctx.hitEntity(to);
      },
    },
  },
};
