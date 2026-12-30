// Runebound Cleric: the more it has on it, the harder it falls.
export default {
  id: "judgement",
  type: "spell",
  kind: "active",
  cls: "cleric",
  only: "sceptre",
  shapes: ["strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Judgement",
  description: "Light weighs a mob and strikes it. Every bad effect on it counts against it: poison, fire, slowness, weakness and the rest.",
  level: 27,
  cost: 30,
  icon: { art16: true, glyph: [], colors: ["#e6a817", "#fffdf4"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:gold_ingot", "minecraft:iron_nugget"],
  stats: [{ icon: "damage", value: "3 hearts", caption: "damage" }, { icon: "damage", value: "1 heart", caption: "an effect" }, { icon: "reach", value: "14 blocks", caption: "reach" }],
  tools: {
    sceptre: {
      text: "The mob you look at, up to 14 blocks away, takes 3 hearts, and 1 heart more for each bad effect on it, 5 at most. Undead take double.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(14), 0.85);
        if (!e) { ctx.warn("§7Look at a mob to judge it"); return undefined; }
        const n = Math.min(5, ctx.badOn(e)), l = ctx.landLater(), side = v.rotY(ctx.flatDir, 90), over = v.up(e.location, ctx.headOf(e) + 1.1);
        for (let t = 0; t < 8; t += 2) ctx.later(t, () => { const tip = (t / 8 - 0.5) * 0.5 * (n ? 1 : 0.3); for (let k = -3; k <= 3; k++) ctx.glow(v.add(v.add(over, v.scale(side, k * 0.28)), { x: 0, y: k * tip * 0.28, z: 0 }), "gold", { size: 0.16, life: 0.18 }); for (const s of [-1, 1]) ctx.glow(v.add(v.add(over, v.scale(side, s * 0.84)), { x: 0, y: s * tip * 0.84 - 0.35, z: 0 }), "gold", { size: 0.28, life: 0.18 }); });   // the scales
        ctx.sound("note.bell", e.location, { volume: 1, pitch: 0.6 });
        ctx.later(8, () => {
          if (!e.isValid) { l.done(); return; }
          const at = v.up(e.location, 1);
          ctx.streak(v.up(at, 6), at, "holy", { step: 0.3, size: 0.3 + n * 0.04 });
          ctx.burst(at, "gold", { count: 16 + n * 5, speed: 4 + n * 0.5, size: 0.18 });
          ctx.wave(v.up(e.location, 0.15), "gold", { radius: 0.4, count: 24, speed: 4, size: 0.18, life: 0.4 });
          ctx.sound("random.anvil_land", at, { volume: 0.6, pitch: 0.7 }); ctx.sound("beacon.power", at, { volume: 0.8, pitch: 1.2 });
          ctx.apply(e, { damage: 6 + n * 2 }, ctx.dir, "holy");
          if (n) ctx.notify(`§6Judgement: §7+${n} heart${n > 1 ? "s" : ""}`, 30);
          l.land(ctx.hitEntity(e)); l.done();
        });
        return l.promise;
      },
    },
  },
};
