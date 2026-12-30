// Runebound Mage: one block of ice, one mob in it.
export default {
  id: "frozen_tomb",
  type: "spell",
  kind: "active",
  cls: "mage",
  only: "wand",
  shapes: ["strike"], does: ["damage", "hits", "lasts", "reach"], noRunes: ["linger"],   // which runes work on it (engine/runes.js)
  element: "frost",
  name: "Frozen Tomb",
  description: "Freeze one mob in a block of ice. It can't do anything in there. Then break the ice, and what's inside with it.",
  level: 31,
  cost: 35,
  sub: { lastMult: 0.5 }, subText: "locks for half as long, does half the damage",   // the one attack whose time is halved too
  icon: { art16: true, glyph: [], colors: ["#a4d2f8", "#3a78d4"] },   // drawn with the bedrock-mob skill (scroll_icons_batch6)
  recipe: ["minecraft:paper", "minecraft:blue_ice", "minecraft:blue_ice"],
  stats: [{ icon: "time", value: "4 sec", caption: "locked in" }, { icon: "damage", value: "5 hearts", caption: "breaking" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    wand: {
      text: "Locks the mob you look at, up to 16 blocks away, in ice for 4 seconds. Your next hit on it that does 2 hearts or more breaks the ice, for 5 hearts more. If nobody breaks it, it melts. Big bosses can't be locked in, but the ice bursts on them for 5 hearts.",
      cast(ctx) {
        const { v } = ctx, far = ctx.reach(16), e = ctx.event?.mob ?? ctx.foe(far, 0.9);
        if (!e?.isValid) { const end = ctx.ray(far).point; ctx.streak(v.add(ctx.origin, v.scale(ctx.dir, 0.8)), end, "frost", { step: 0.4, size: 0.14 }); ctx.shard(end, "frost", { count: 8 }); ctx.sound("random.glass", ctx.center, { volume: 0.6, pitch: 1.5 }); return { point: end }; }
        const at = ctx.groundAt({ ...e.location }), ticks = ctx.lasts(80), boss = ctx.isBoss(e), big = Math.max(0.8, Math.min(3, ctx.headOf(e) / 2)), key = `tomb${e.id}`;
        ctx.streak(v.add(ctx.origin, v.scale(ctx.dir, 0.8)), v.up(e.location, 1), "frost", { step: 0.4, size: 0.16 });
        ctx.sound("random.glass", at, { volume: 1, pitch: 0.6 }); ctx.sound("mob.player.hurt_freeze", at, { volume: 1, pitch: 0.7 });
        ctx.apply(e, {}, ctx.dir, "frost");
        const burst = () => {
          ctx.shard(v.up(at, 1), "frost", { count: 34, speed: 7 }); ctx.wave(v.up(at, 0.3), "frost", { radius: 0.4, count: 30, speed: 7, size: 0.2, life: 0.4 });
          ctx.sound("random.glass", at, { volume: 1, pitch: 0.8 }); ctx.sound("random.explode", at, { volume: 0.35, pitch: 1.7 });
          if (e.isValid) ctx.sure().apply(e, { damage: 10 }, ctx.dir, "frost");
        };
        if (boss) { ctx.later(4, burst); return ctx.hitEntity(e); }
        const box = ctx.plant(key, "frozen_tomb", at, ticks, { scale: big, dir: ctx.flatDir }), end = ctx.now + ticks;
        let whole = true;
        ctx.stun(e, 80);
        ctx.later(2, () => ctx.onDealt(key, ticks, (m, damage) => {
          if (!whole || m.id !== e.id || damage < 4 || ctx.now > end) return;
          whole = false; box?.remove(); ctx.later(1, burst);
          try { e.removeEffect("slowness"); e.removeEffect("weakness"); } catch { /* gone */ }
        }));
        ctx.later(ticks + 1, () => { delete ctx.state().planted?.[key]; });
        return ctx.hitEntity(e);
      },
    },
  },
};
