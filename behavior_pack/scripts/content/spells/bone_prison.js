// Runebound Necromancer: ribs that close.
export default {
  id: "bone_prison",
  type: "spell",
  kind: "active",
  cls: "necromancer",
  only: "scythe",
  shapes: ["strike"], does: ["hits", "lasts", "reach"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Bone Prison",
  description: "A rib cage bursts out of the ground round one mob and closes. It can't get out, and nothing it does gets out either.",
  level: 13,
  cost: 3,
  icon: { art16: true, glyph: [], colors: ["#efe6cf", "#58d2cc"] },   // drawn with the bedrock-mob skill (scroll_icons_batch6)
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:bone", "minecraft:iron_nugget"],
  stats: [{ icon: "time", value: "3 sec", caption: "locked in" }, { icon: "reach", value: "14 blocks", caption: "reach" }],
  tools: {
    scythe: {
      text: "Locks the mob you look at in for 3 seconds, up to 14 blocks away: it can't move, hit or shoot. Your risen go after it. Big bosses are only slowed.",
      cast(ctx) {
        const { v } = ctx, far = ctx.reach(14), e = ctx.foe(far, 0.9), ticks = ctx.lasts(60);
        const at = ctx.groundAt(e?.isValid ? { ...e.location } : ctx.fromImpact ? ctx.center : ctx.ray(far).point), boss = ctx.isBoss(e);
        ctx.model("bone_prison", at, { life: ticks / 20, dir: ctx.flatDir, scale: e?.isValid ? Math.max(0.9, Math.min(2.6, ctx.headOf(e) / 2.1)) : 1 });
        ctx.sound("mob.skeleton.step", at, { volume: 1, pitch: 0.5 }); ctx.sound("dig.soul_sand", at, { volume: 1, pitch: 0.6 }); ctx.debris(at, "earth", { count: 18, speed: 4 });
        ctx.later(5, () => { ctx.sound("random.anvil_land", at, { volume: 0.3, pitch: 0.7 }); ctx.wave(v.up(at, 0.2), "shadow", { radius: 0.4, count: 20, speed: 3, size: 0.15, life: 0.4 }); });
        if (!e?.isValid) return { point: v.up(at, 0.5) };
        ctx.apply(e, { slow: [60, boss ? 1 : 6] }, ctx.dir, "shadow");
        if (!boss) ctx.stun(e, 60);
        if (ctx.helpers().length) ctx.sendAt(e);
        return ctx.hitEntity(e);
      },
    },
  },
};
