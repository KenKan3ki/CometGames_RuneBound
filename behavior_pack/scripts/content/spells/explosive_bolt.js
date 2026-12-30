// Runebound Ranger: a bolt with a surprise tied to it.
export default {
  id: "explosive_bolt",
  type: "spell",
  kind: "active",
  cls: "ranger",
  only: "bow",
  shapes: ["shot", "area"], does: ["damage", "hits", "radius"], noRunes: ["pierce", "ricochet", "linger"],   // which runes work on it (engine/runes.js)
  name: "Explosive Bolt",
  description: "Tie gunpowder to a bolt and shoot it. It goes off where it lands. Made for the crossbow. It breaks no blocks and doesn't hurt you.",
  level: 35,
  cost: 35,
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#2b1d16"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:arrow", "minecraft:gunpowder", "minecraft:gunpowder"],
  stats: [{ icon: "damage", value: "5 hearts", caption: "damage" }, { icon: "area", value: "4 blocks", caption: "area" }],
  tools: {
    bow: {
      text: "An extra bolt or arrow. Where it hits a mob or a block, every mob within 4 blocks takes 5 hearts and is thrown back.",
      cast(ctx) {
        const { v } = ctx, l = ctx.landLater(), r = ctx.area(4), sure = ctx.sure(), dir = ctx.dir;
        let gone = false;
        const bang = (at, mob) => {
          if (gone) return;
          gone = true;
                  ctx.sound("random.explode", at, { volume: 1, pitch: 0.95 });
          ctx.wave(v.up(at, 0.3), "fire", { radius: 0.4, count: 40, speed: r * 2.4, size: 0.24, life: 0.4 });
          ctx.burst(v.up(at, 0.5), "fire", { count: 34, speed: 6, size: 0.24, life: 0.5 });
          ctx.smoke(v.up(at, 0.6), "earth", { count: 16, speed: 2.4, size: 0.42, radius: 1, life: 1.3, color: [0.25, 0.23, 0.22] });
          if (ctx.near({ location: at }, 14)) ctx.shake(0.2, 0.3);
          let first = mob;
          for (const e of ctx.mobsNear(at, r)) { sure.apply(e, { damage: 10, knock: 0.8, up: 0.3, cause: "entityExplosion" }, v.sub(e.location, at), "steel"); first ??= e; }
          l.land(ctx.hitEntity(first) ?? { point: at, block: true }); l.done();
        };
        if (ctx.event?.mob?.isValid) { bang({ ...ctx.event.mob.location }, ctx.event.mob); return l.promise; }
        ctx.sound("crossbow.shoot", ctx.center, { volume: 1, pitch: 0.8 }); ctx.sound("random.fuse", ctx.center, { volume: 0.6, pitch: 1.5 });
        const a = ctx.shootArrow({ dir, speed: 3, applies: true, onMob: (e) => bang({ ...e.location }, e), onBlock: (loc) => bang(loc ? v.up(v.add(loc, { x: 0.5, y: 0, z: 0.5 }), 1) : ctx.ray(40).point) });
        for (let t = 1; t < 30; t++) ctx.later(t, () => { if (!gone && a?.isValid) ctx.burst(a.location, "fire", { count: 2, speed: 0.8, size: 0.1, life: 0.3 }); });   // the lit fuse
        ctx.later(80, () => l.done());
        return l.promise;
      },
    },
  },
};
