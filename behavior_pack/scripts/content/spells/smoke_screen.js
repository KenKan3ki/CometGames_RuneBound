// Runebound Rogue: a big cloud where only you know the way.
export default {
  id: "smoke_screen",
  type: "spell",
  kind: "hybrid",
  cls: "rogue",
  only: "dagger",
  shapes: ["area"], does: ["hits", "radius", "lasts"], noRunes: ["linger"],   // which runes work on it (engine/runes.js)
  name: "Smoke Screen",
  description: "Fill the whole place with smoke. Nobody sees you in it, and the mobs in it can't see at all. Your dagger hits from the smoke count as out of hiding.",
  level: 25,
  cost: 30,
  charge: 4,
  canCast: (ctx) => (ctx.pressed || !ctx.running("smoke_screen") ? undefined : "~still there"),
  icon: { art16: true, glyph: [], colors: ["#7c7f8a", "#2b1d16"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:gunpowder", "minecraft:gunpowder", "minecraft:string"],
  stats: [{ icon: "time", value: "6 sec", caption: "lasts" }, { icon: "area", value: "5 blocks", caption: "area" }, { icon: "damage", value: "3 hearts", caption: "next hit" }, { icon: "time", value: "2 seconds", caption: "between" }],
  tools: {
    dagger: {
      text: "The cloud reaches 5 blocks around you and lasts 6 seconds. In it, you're invisible and mobs are blinded. Every 2 seconds in it, your next dagger hit deals 3 more hearts.",
      cast(ctx) {
        const { v } = ctx, at = ctx.groundAt({ ...ctx.here }), grey = [0.38, 0.37, 0.42], s = ctx.state(), end = ctx.lasts(120), first = ctx.mobsNear(at, ctx.area(5))[0];
        ctx.sound("random.fizz", at, { volume: 1, pitch: 0.4 });
        ctx.sound("random.explode", at, { volume: 0.3, pitch: 1.5 });
        ctx.during("smoke_screen", end, 20, () => {});
        ctx.zone(at, { radius: 5, seconds: 6, every: 10, element: "steel",
          look: (c, p, r) => { for (const [h, n] of [[0.5, 11], [1.6, 9], [2.6, 5]]) c.smoke(v.up(p, h), "shadow", { count: n, speed: 0.5, size: 0.5, radius: r * 0.75, life: 1.3, color: grey }); },
          hits: { effects: [["blindness", 40, 0]] },
          onPulse: (c, p, mobs, k) => { if (v.dist(p, c.player.location) > ctx.area(5) + 0.5) return; try { c.player.addEffect("invisibility", 25, { amplifier: 0, showParticles: false }); } catch { /* left */ } if (k % 4 === 0) s.vanishUntil = Math.max(s.vanishUntil ?? 0, c.now + 38); } });
        return ctx.hitEntity(first) ?? { point: v.up(at, 1) };
      },
    },
  },
};
