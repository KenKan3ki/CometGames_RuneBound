// Runebound Barbarian: come here, and bleed.
export default {
  id: "chain_hook",
  type: "spell",
  kind: "active",
  cls: "barbarian",
  only: "axe",
  shapes: ["strike"], does: ["damage", "hits", "reach"], noRunes: ["force"],   // which runes work on it (engine/runes.js)
  name: "Chain Hook",
  description: "Throw a barbed hook into a mob and tear it toward you. The wound keeps bleeding.",
  level: 25,
  cost: 25,
  icon: { art16: true, glyph: [], colors: ["#7c7f8a", "#8e1a1a"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:string", "minecraft:string"],
  stats: [{ icon: "damage", value: "1 heart", caption: "damage" }, { icon: "damage", value: "6 times", caption: "bleeding" }, { icon: "reach", value: "14 blocks", caption: "reach" }],
  tools: {
    axe: {
      text: "The mob you look at, up to 14 blocks away, takes 1 heart, is pulled to your feet and bleeds for half a heart a second, 6 times.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(14), 0.85);
        if (!e) { ctx.warn("§7Look at a mob to hook it"); return undefined; }
        const red = [0.8, 0.05, 0.05], links = (far) => { const a = v.up(ctx.player.location, 1), d = v.sub(v.up(e.location, 0.9), a), n = Math.max(2, Math.round(v.len(d) / 0.45)); for (let k = 0; k <= n * far; k++) ctx.glow(v.add(a, v.scale(d, k / n)), "steel", { size: k % 2 ? 0.2 : 0.11, life: 0.14, color: k > n - 3 ? red : undefined }); };
        ctx.sound("item.trident.throw", ctx.player.location, { volume: 1, pitch: 0.5 });
        for (let t = 1; t <= 3; t++) ctx.later(t, () => { if (e.isValid) links(t / 3); });
        ctx.apply(e, { damage: 2 }, ctx.flatDir, "steel");
        ctx.bleed(e, 6);
        ctx.later(4, () => {
          if (!e.isValid) return;
          ctx.burst(v.up(e.location, 1), "fire", { count: 18, speed: 3.5, size: 0.13, color: red });
          ctx.sound("mob.ravager.bite", e.location, { volume: 0.8, pitch: 0.9 });
          ctx.reel(e);
        });
        for (let t = 5; t <= 13; t++) ctx.later(t, () => { if (e.isValid && v.dist(e.location, ctx.player.location) > 2) links(1); });
        return ctx.hitEntity(e);
      },
    },
  },
};
