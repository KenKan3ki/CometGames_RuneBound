// Runebound Necromancer: it has six seconds.
export default {
  id: "doom",
  type: "spell",
  kind: "active",
  cls: "necromancer",
  only: "scythe",
  shapes: ["strike"], does: ["damage", "hits", "lasts", "reach"], noRunes: ["twin"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Doom",
  description: "Turn over an hourglass above a mob. When the sand is gone, everything you did to it comes back.",
  level: 35,
  cost: 5,
  canCast: (ctx) => { const e = ctx.foe(16, 0.85); return e && ctx.recently("doom", e, 120) ? (ctx.pressed ? "Its time is already running" : "~already doomed") : undefined; },
  icon: { art16: true, glyph: [], colors: ["#2b1d3f", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:sand", "minecraft:soul_sand"],
  stats: [{ icon: "damage", value: "5 hearts", caption: "at the end" }, { icon: "damage", value: "+40%", caption: "of its loss" }, { icon: "time", value: "6 sec", caption: "until then" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    scythe: {
      text: "The mob you look at, up to 16 blocks away. After 6 seconds it takes 5 hearts, plus 40% of the health it lost in that time.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(16), 0.85), l = ctx.landLater(), sure = ctx.sure(), end = 120, red = [0.9, 0.1, 0.2];
        if (!e) { ctx.warn("§7Look at a mob to doom it"); return undefined; }
        const start = ctx.healthOf(e).have, side = v.rotY(ctx.flatDir, 90);
        ctx.remember("doom", e);
        ctx.apply(e, {}, ctx.flatDir, "shadow");
        ctx.sound("note.bell", e.location, { volume: 1, pitch: 0.5 });
        for (let t = 0; t < end; t += 10) ctx.later(t + 1, () => {
          if (!e.isValid) return;
          const c = v.up(e.location, ctx.headOf(e) + 1.1), left = 1 - t / end, dot = (x, y, el, o) => ctx.glow(v.add(v.up(c, y), v.scale(side, x)), el, { size: 0.15, life: 0.55, ...o });
          for (const x of [-0.32, 0, 0.32]) { dot(x, 0.5, "void"); dot(x, -0.5, "void"); }
          for (const x of [-0.2, 0.2]) { dot(x, 0.25, "void"); dot(x, -0.25, "void"); }
          dot(0, 0, "fire", { color: red, size: 0.1 });
          dot(0, 0.28, "fire", { color: red, size: 0.08 + 0.26 * left }); dot(0, -0.32, "fire", { color: red, size: 0.08 + 0.26 * (1 - left) });   // the sand runs down
          if (t % 20 === 0) ctx.sound("random.click", e.location, { volume: 0.6, pitch: 0.7 + t / 150 });
        });
        ctx.later(end, () => {
          if (e.isValid) {
            const lost = Math.max(0, start - ctx.healthOf(e).have), at = v.up(e.location, 1);
            ctx.smoke(at, "shadow", { count: 26, speed: 2.4, size: 0.4, radius: 0.7, color: [0.16, 0.08, 0.2] });
            ctx.burst(at, "fire", { count: 30, speed: 6, size: 0.18, color: red });
            ctx.streak(v.up(at, 5), v.up(at, -0.8), "void", { step: 0.2, size: 0.34, life: 0.45 });
            ctx.sound("mob.wither.break_block", at, { volume: 0.6, pitch: 0.7 }); ctx.sound("note.bell", at, { volume: 1, pitch: 0.5 });
            sure.apply(e, { damage: 10 }, ctx.flatDir, "shadow");
            if (lost > 0 && e.isValid) sure.hurt(e, lost * (ctx.mod.sub ? 0.2 : 0.4) / (ctx.power || 1), "magic", "shadow");
            l.land(ctx.hitEntity(e));
          }
          l.done();
        });
        return l.promise;
      },
    },
  },
};
