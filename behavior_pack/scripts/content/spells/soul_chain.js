// Runebound Necromancer: what one feels, they all feel.
export default {
  id: "soul_chain",
  type: "spell",
  kind: "active",
  cls: "necromancer",
  only: "scythe",
  shapes: ["area"], does: ["hits", "lasts", "reach"], noRunes: ["pull", "force", "linger"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Soul Chain",
  description: "Tie the souls of mobs together. Hurt one of them, and the others hurt too.",
  level: 29,
  cost: 4,
  canCast: (ctx) => { const e = ctx.foe(20, 0.8) ?? ctx.mobsNear(ctx.here, 8)[0]; return !e || ctx.mobsNear(e.location, 8).length < 2 ? (ctx.pressed ? "You need two mobs near each other" : "~only one mob") : undefined; },
  icon: { art16: true, glyph: [], colors: ["#2aaab4", "#2b1d3f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:chain"],
  stats: [{ icon: "damage", value: "30%", caption: "shared" }, { icon: "damage", value: "4", caption: "mobs" }, { icon: "time", value: "8 sec", caption: "lasts" }, { icon: "reach", value: "12 blocks", caption: "reach" }],
  tools: {
    scythe: {
      text: "The mob you look at, up to 12 blocks away, and the 3 mobs nearest to it are chained for 8 seconds, 4 mobs in all. 30% of all damage one of them takes hits the others too.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(12), 0.8) ?? ctx.mobsNear(ctx.here, 8)[0], end = ctx.lasts(160), teal = [0.3, 0.9, 0.85];
        if (!e) { ctx.warn("§7Look at a mob to chain it"); return undefined; }
        const mobs = ctx.mobsNear(e.location, 8).filter((m) => m.id !== e.id).sort((a, b) => v.dist(a.location, e.location) - v.dist(b.location, e.location)).slice(0, 3);
        mobs.unshift(e);
        for (const m of mobs) { ctx.apply(m, {}, v.sub(m.location, ctx.here), "shadow"); ctx.smoke(v.up(m.location, 1), "shadow", { count: 6, speed: 0.8, size: 0.24, radius: 0.4, color: [0.2, 0.14, 0.28] }); }
        ctx.chainSouls(mobs, end, 0.3);
        for (let t = 0; t < end; t += 10) ctx.later(t + 1, () => {
          const on = mobs.filter((m) => m.isValid);
          for (let k = 0; k + 1 < on.length + (on.length > 2 ? 1 : 0); k++) { const a = v.up(on[k].location, 1), d = v.sub(v.up(on[(k + 1) % on.length].location, 1), a), n = Math.min(24, Math.max(3, Math.round(v.len(d) / 0.4))); for (let j = 0; j <= n; j++) ctx.glow(v.add(v.add(a, v.scale(d, j / n)), { x: 0, y: -Math.sin(j / n * Math.PI) * 0.35, z: 0 }), "shadow", { size: j % 2 ? 0.2 : 0.11, life: 0.55, color: teal }); }
        });
        ctx.sound("armor.equip_chain", e.location, { volume: 1, pitch: 0.5 }); ctx.sound("mob.warden.sonic_charge", e.location, { volume: 0.4, pitch: 1.5 });
        return ctx.hitEntity(e);
      },
    },
  },
};
