// Runebound Vanguard: pulls a mob to you.
export default {
  id: "hook_chain",
  type: "spell",
  kind: "active",
  cls: "vanguard",
  only: "mace",
  shapes: ["strike"], does: ["hits", "reach"], noRunes: ["force"],   // which runes work on it (engine/runes.js)
  subText: "taunts it for half as long",
  name: "Hook Chain",
  description: "Throw a chain at the mob you look at and pull it to your feet. It's taunted, so it stays on you.",
  level: 7,
  cost: 20,
  icon: { art16: true, glyph: [], colors: ["#7c7f8a", "#b8860b"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:tripwire_hook", "minecraft:iron_nugget"],
  stats: [{ icon: "reach", value: "12 blocks", caption: "reach" }, { icon: "time", value: "10 sec", caption: "taunted" }],
  tools: {
    mace: {
      text: "Reaches up to 12 blocks. The mob is dragged to you and taunted for 10 seconds.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(12), 0.85);
        if (!e) { ctx.warn("§7Look at a mob to hook it"); return undefined; }
        const link = (far) => { const a = v.up(ctx.player.location, 1), b = v.up(e.location, 0.9), d = v.sub(b, a), n = Math.max(2, Math.round(v.len(d) / 0.35)); for (let k = 0; k <= n * far; k++) ctx.glow(v.add(a, v.scale(d, k / n)), "steel", { size: k % 2 ? 0.16 : 0.1, life: 0.12 }); };
        ctx.sound("item.trident.throw", ctx.player.location, { volume: 0.9, pitch: 0.8 });
        for (let t = 1; t <= 3; t++) ctx.later(t, () => { if (e.isValid) link(t / 3); });
        ctx.later(4, () => {
          if (!e.isValid) return;
          ctx.sound("random.anvil_land", e.location, { volume: 0.4, pitch: 1.4 });
          ctx.burst(v.up(e.location, 1), "steel", { count: 10, speed: 3, size: 0.13 });
          ctx.reel(e);
        });
        for (let t = 5; t <= 14; t++) ctx.later(t, () => { if (e.isValid && v.dist(e.location, ctx.player.location) > 2) link(1); });
        ctx.apply(e, {}, ctx.flatDir, "steel");
        ctx.taunt(e, 200);
        return ctx.hitEntity(e);
      },
    },
  },
};
