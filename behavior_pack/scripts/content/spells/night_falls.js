// Runebound Rogue: lights out.
export default {
  id: "night_falls",
  type: "spell",
  kind: "active",
  cls: "rogue",
  only: "dagger",
  shapes: ["area"], does: ["damage", "hits", "radius"], noRunes: ["twin", "linger", "pull"],   // Twin would cost more than the whole bar; which runes work on it (engine/runes.js)
  name: "Night Falls",
  description: "Put out the light. When it comes back, every mob around you has a dagger wound in its back, and nobody saw you move.",
  level: 50,
  cost: 40,
  canCast: (ctx) => (ctx.regardless || ctx.mobsNear(ctx.here, ctx.area(8)).length ? undefined : "~nobody near"),
  icon: { art16: true, glyph: [], colors: ["#0f0a1a", "#eef1f3"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:ink_sac", "minecraft:ender_pearl", "minecraft:black_dye"],
  stats: [{ icon: "damage", value: "5 hearts", caption: "each mob" }, { icon: "area", value: "8 blocks", caption: "area" }, { icon: "damage", value: "5 points", caption: "after it" }],
  tools: {
    dagger: {
      text: "You're invisible for 2 seconds, and every mob within 8 blocks of you, 16 at most, is stabbed from behind for 5 hearts, one after the other. You end with 5 combo points, and your next dagger hit in that time comes from the shadows.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, me = { ...ctx.here }, r = ctx.area(8), sure = ctx.sure(), l = ctx.landLater(), night = [0.05, 0.03, 0.1], mobs = ctx.mobsNear(me, r).sort((a, b) => v.dist(a.location, me) - v.dist(b.location, me)).slice(0, 16);
        ctx.effect(p, "invisibility", 40, 0); ctx.state().vanishUntil = ctx.now + 40;
        ctx.sound("mob.warden.heartbeat", me, { volume: 1, pitch: 0.5 }); ctx.sound("random.fizz", me, { volume: 0.7, pitch: 0.5 });
        for (let t = 0; t < 40; t += 8) ctx.later(t + 1, () => { ctx.smoke(v.up(me, 2.6), "shadow", { count: 16, speed: 0.6, size: 0.75, radius: r * 0.8, life: 0.9, color: night }); for (let j = -3; j <= 3; j++) { const a = j * 0.38; ctx.glow(v.add(me, { x: Math.cos(a) * 0.6 - 0.3, y: 4.6 + Math.sin(a) * 0.9, z: 0 }), "steel", { size: 0.24 - Math.abs(j) * 0.04, life: 0.5 }); } });   // the dark, and a thin moon
        mobs.forEach((e, k) => ctx.later(5 + k * 2, () => {
          if (!e.isValid) return;
          let look; try { look = v.flat(e.getViewDirection()); } catch { look = ctx.flatDir; }
          const at = v.up(e.location, 1.1), back = v.add(at, v.scale(look, -1.5));
          ctx.smoke(back, "shadow", { count: 6, speed: 0.6, size: 0.32, radius: 0.3, color: night });
          ctx.streak(back, at, "steel", { step: 0.14, size: 0.26, life: 0.3 });
          ctx.sound("game.player.attack.strong", at, { volume: 0.8, pitch: 1.3 + (k % 4) * 0.12 });
          sure.apply(e, { damage: 10 }, look, "steel"); l.land(ctx.hitEntity(e));
        }));
        ctx.later(7 + mobs.length * 2, () => { if (mobs.length) { ctx.addCombo(ctx.half(5)); ctx.jobXp(3); ctx.notify("§5Night Falls", 30); } l.done(); });
        return l.promise;
      },
    },
  },
};
