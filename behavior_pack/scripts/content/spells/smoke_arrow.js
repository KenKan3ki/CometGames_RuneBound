// Runebound Ranger: an arrow that leaves a cloud to hide in.
export default {
  id: "smoke_arrow",
  type: "spell",
  kind: "active",
  cls: "ranger",
  only: "bow",
  shapes: ["area"], does: ["hits", "radius", "lasts"],   // which runes work on it (engine/runes.js)
  name: "Smoke Arrow",
  description: "Your arrow bursts into thick smoke. Mobs in it can't see, and nobody can see you while you stand in it.",
  level: 16,
  cost: 20,
  icon: { art16: true, glyph: [], colors: ["#7c7f8a", "#2b1d16"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:arrow", "minecraft:gunpowder"],
  stats: [{ icon: "time", value: "6 sec", caption: "lasts" }, { icon: "area", value: "3 blocks", caption: "area" }],
  tools: {
    bow: {
      text: "The cloud is 3 blocks wide on each side and lasts 6 seconds. Mobs in it are blinded, and you're invisible as long as you're in it.",
      cast(ctx) {
        const { v } = ctx, grey = [0.42, 0.42, 0.45];
        const cloud = (at) => {
          ctx.sound("random.fizz", at, { volume: 1, pitch: 0.6 });
          ctx.zone(at, { radius: 3, seconds: 6, every: 10, element: "steel",
            look: (c, p, r) => { c.smoke(v.up(p, 0.5), "shadow", { count: 12, speed: 0.5, size: 0.42, radius: r * 0.7, life: 1.2, color: grey }); c.smoke(v.up(p, 1.6), "shadow", { count: 7, speed: 0.4, size: 0.38, radius: r * 0.5, life: 1.2, color: grey }); },
            hits: { effects: [["blindness", 40, 0]] },
            onPulse: (c, p) => { if (v.dist(p, c.player.location) <= ctx.area(3) + 0.5) { try { c.player.addEffect("invisibility", 25, { amplifier: 0, showParticles: false }); } catch { /* left */ } } } });
        };
        const mob = ctx.event?.mob;
        if (mob?.isValid) { cloud({ ...mob.location }); return ctx.hitEntity(mob); }
        const l = ctx.landLater();
        ctx.sound("random.bow", ctx.center, { volume: 1, pitch: 0.9 });
        ctx.shootArrow({ dir: ctx.dir, speed: 2.6, onMob(e) { cloud({ ...e.location }); l.land(ctx.hitEntity(e)); }, onBlock(at) { cloud(at); l.land({ point: at, block: true }); l.done(); } });
        ctx.later(60, () => l.done());
        return l.promise;
      },
    },
  },
};
