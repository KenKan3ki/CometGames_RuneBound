// Runebound Bard: it dances, and you hold the strings.
export default {
  id: "puppet_dance",
  type: "spell",
  kind: "active",
  cls: "bard",
  only: "instrument",
  shapes: ["strike"], does: ["hits", "lasts", "reach"], noRunes: ["twin"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Puppet Dance",
  description: "Pull the strings, and a mob forgets the fight and dances on the spot.",
  level: 33,
  cost: 35,
  canCast: (ctx) => { const e = ctx.foe(12, 0.85); return e && ctx.isBoss(e) ? (ctx.pressed ? "This one doesn't dance" : "~too big to dance") : e && ctx.recently("puppet", e, 120) ? (ctx.pressed ? "It's already dancing" : "~already dancing") : undefined; },
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#ffd64f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:string", "minecraft:stick"],
  stats: [{ icon: "time", value: "6 sec", caption: "dancing" }, { icon: "reach", value: "12 blocks", caption: "reach" }],
  tools: {
    instrument: {
      text: "The mob you look at, up to 12 blocks away, spins for 6 seconds and can't walk, hit or shoot. You can hit it while it dances. Bosses don't dance.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(12), 0.85);
        if (!e || ctx.isBoss(e)) { ctx.warn("§7Look at a mob to make it dance"); return undefined; }
        const end = ctx.lasts(120), side = v.rotY(ctx.flatDir, 90);
        ctx.remember("puppet", e);
        ctx.apply(e, {}, ctx.flatDir, "arcane");
        ctx.stun(e, 120);
        ctx.twirl(e, end);
        for (let t = 0; t < end; t += 5) ctx.later(t + 1, () => {
          if (!e.isValid) return;
          const top = v.up(e.location, ctx.headOf(e) + 1.6), sway = Math.sin(t * 0.25) * 0.35;
          for (let k = -2; k <= 2; k++) ctx.glow(v.add(top, v.scale(side, k * 0.25 + sway)), "gold", { size: 0.17, life: 0.3 });   // the wooden cross
          for (const s of [-0.5, 0.5]) ctx.streak(v.add(top, v.scale(side, s + sway)), v.add(v.up(e.location, 1), v.scale(side, s * 0.7)), "holy", { step: 0.22, size: 0.07, life: 0.28 });
          if (t % 10 === 0) ctx.sound("note.banjo", e.location, { volume: 0.8, pitch: [1, 1.26, 1.5, 1.26, 1.12, 0.94][(t / 10) % 6] });
        });
        return ctx.hitEntity(e);
      },
    },
  },
};
