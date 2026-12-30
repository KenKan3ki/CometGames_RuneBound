// Runebound Mage: a hard jet of water that shoves a mob away and leaves it wet.
export default {
  id: "water_jet",
  type: "spell",
  kind: "active",
  cls: "mage",
  only: "wand",
  shapes: ["strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  element: "water",
  name: "Water Jet",
  description: "A hard jet of water shoves a mob away and soaks it. Lightning shocks a wet mob, and frost freezes it solid. It also puts out fires.",
  level: 11,
  cost: 10,
  icon: { art16: true, glyph: [], colors: ["#3a76d0", "#a4d2f8"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:kelp", "minecraft:lapis_lazuli"],
  stats: [{ icon: "damage", value: "1.5 hearts", caption: "damage" }, { icon: "time", value: "6 sec", caption: "wet" }, { icon: "reach", value: "10 blocks", caption: "reach" }],
  tools: {
    wand: {
      text: "The mob you look at, up to 10 blocks away, takes 1.5 hearts, is pushed back and is Wet for 6 seconds. Fire on the mob, on you and on the ground in the way goes out.",
      cast(ctx) {
        const { v } = ctx, far = ctx.reach(10), e = ctx.foe(far, 0.8), from = ctx.fromImpact ? ctx.origin : v.up(ctx.player.location, 1.3);
        const wall = ctx.wall(far), to = e ? v.up(e.location, 0.9) : ctx.forward(Math.min(far, wall?.dist ?? far)), d = v.sub(to, from), n = Math.max(2, Math.ceil(v.len(d) / 0.45));
        for (let t = 0; t < 3; t++) ctx.later(t * 2, () => { for (let k = 1; k <= n; k++) ctx.glow(v.add(from, v.scale(d, k / n)), "water", { size: 0.26 - t * 0.05, life: 0.25, shape: "drop" }); });
        ctx.later(2, () => { ctx.burst(to, "water", { count: 20, speed: 4, size: 0.16, gravity: -8 }); ctx.wave(to, "water", { radius: 0.2, count: 16, speed: 3, size: 0.14, life: 0.35 }); });
        ctx.sound("bucket.empty_water", from, { volume: 1, pitch: 1.4 });
        ctx.sound("random.splash", to, { volume: 0.8, pitch: 1.1 });
        try { ctx.player.extinguishFire(true); } catch { /* not burning */ }
        for (let k = 1; k <= n; k++) { const b = ctx.block(v.add(from, v.scale(d, k / n))); if (b?.typeId === "minecraft:fire") ctx.setBlock(b, "minecraft:air"); }
        if (!e) return { point: to };
        ctx.apply(e, { damage: 3, knock: 1.1, up: 0.2 }, d, "water");
        return ctx.hitEntity(e);
      },
    },
  },
};
