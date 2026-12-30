// Runebound Mage: a slow ball of storm that bites everything it passes.
export default {
  id: "thunder_orb",
  type: "spell",
  kind: "active",
  cls: "mage",
  only: "wand",
  shapes: ["shot", "area"], does: ["damage", "hits", "radius", "reach"], noRunes: ["pierce", "ricochet", "fork", "linger"],   // which runes work on it (engine/runes.js)
  element: "storm",
  name: "Thunder Orb",
  description: "Let go of a slow ball of storm. It floats straight on, and lightning jumps from it to every mob near it.",
  level: 27,
  cost: 30,
  icon: { art16: true, glyph: [], colors: ["#5a6d8c", "#ffd64f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:copper_ingot", "minecraft:amethyst_shard"],
  stats: [{ icon: "damage", value: "1 heart", caption: "each zap" }, { icon: "damage", value: "twice", caption: "a second" }, { icon: "area", value: "4 blocks", caption: "area" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    wand: {
      text: "The orb floats 16 blocks, about 5 blocks a second. It zaps every mob within 4 blocks of it twice a second, for 1 heart each time. It floats level, and up if you look up. At a wall it stops and hangs there.",
      cast(ctx) {
        const { v } = ctx, look = ctx.aimed(ctx.reach(16)), dir = look.y > 0.3 ? v.norm(look) : v.flat(look), from = v.add(ctx.fromImpact ? v.add(v.up(ctx.center, 1), v.scale(dir, -3)) : v.up(ctx.origin, -0.3), v.scale(dir, 0.6)), far = Math.min(ctx.reach(16), ctx.wall(ctx.reach(16), from, dir)?.dist ?? 99), r = ctx.area(4), hit = ctx.sure().with({ chained: false }), l = ctx.landLater();
        const orb = ctx.model("crystal", from, { dir, scale: 1.5 }), steps = Math.round(ctx.reach(16) / 0.25);
        ctx.sound("item.trident.thunder", from, { volume: 0.5, pitch: 1.2 });
        for (let t = 0; t <= steps; t++) ctx.later(t, () => {
          const at = v.add(from, v.scale(dir, Math.min(far, t * 0.25)));
          orb?.move(at, dir);
          if (t % 2 === 0) { ctx.glow(at, "storm", { size: 0.5, life: 0.25 }); ctx.swirl(at, "storm", { radius: 0.6, count: 4, speed: 2, size: 0.13, life: 0.3 }); }
          if (t % 10 === 0 && t < steps) {
            for (const e of ctx.mobsNear(v.up(at, -0.9), r)) {
              ctx.zap(at, v.up(e.location, 1), "storm");
              hit.apply(e, { damage: 2 }, v.sub(e.location, at), "storm");
              l.land(ctx.hitEntity(e));
            }
            ctx.sound("block.copper_bulb.turn_on", at, { volume: 0.5, pitch: 1.6 });
          }
          if (t === steps) { orb?.remove(); ctx.burst(at, "storm", { count: 24, speed: 5, size: 0.17 }); ctx.sound("item.trident.thunder", at, { volume: 0.3, pitch: 1.8 }); l.done(); }
        });
        return l.promise;
      },
    },
  },
};
