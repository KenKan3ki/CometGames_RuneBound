// Runebound Necromancer: a sickness that jumps to the next mob.
export default {
  id: "plague_touch",
  type: "spell",
  cls: "necromancer",
  only: "scythe",
  shapes: ["strike"], does: ["hits", "reach"],   // which runes work on it (engine/runes.js)
  element: "poison",
  name: "Plague Touch",
  description: "Touch a mob and make it very sick. If it dies while it's sick, the plague jumps to the mobs around it.",
  level: 16,
  cost: 3,
  icon: { art16: true, glyph: [], colors: ["#55a036", "#2b1d16"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:spider_eye"],
  stats: [{ icon: "time", value: "6 sec", caption: "poison" }, { icon: "area", value: "3 blocks", caption: "spreads" }, { icon: "reach", value: "4 blocks", caption: "reach" }],
  tools: {
    scythe: {
      text: "The mob in front of you, up to 4 blocks away, gets Poison II for 6 seconds. If it dies in that time, mobs within 3 blocks of it get the same, and so on. Poison can't take a mob's last bit of health.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(4), 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const green = [0.45, 0.7, 0.15], long = ctx.lasts(120);
        const infect = (mob, c, dir) => {
          c.apply(mob, { effects: [["poison", 120, 1]] }, dir, "poison");
          c.smoke(v.up(mob.location, 1), "poison", { count: 8, speed: 0.8, size: 0.24, radius: 0.4, color: green });
          for (let t = 10; t < long; t += 12) ctx.later(t, () => { if (mob.isValid) ctx.glow(v.up(mob.location, 1.4 + (t % 24) / 40), "poison", { size: 0.15, life: 0.6, shape: "bubble" }); });
          ctx.onDeath(mob, long, (at, sub) => {
            ctx.smoke(v.up(at, 0.8), "poison", { count: 18, speed: 2.2, size: 0.32, radius: 0.8, color: green });
            ctx.wave(v.up(at, 0.4), "poison", { radius: 0.3, count: 24, speed: 6, size: 0.17, life: 0.45 });
            ctx.sound("mob.slime.squish", at, { volume: 1, pitch: 0.6 });
            for (const o of ctx.mobsNear(at, 3)) if (o.id !== mob.id) infect(o, sub, v.sub(o.location, at));
          });
        };
        infect(e, ctx, ctx.flatDir);
        ctx.sound("mob.zombie.unfect", e.location, { volume: 0.4, pitch: 1.6 });
        ctx.sound("mob.slime.squish", e.location, { volume: 0.8, pitch: 0.8 });
        return ctx.hitEntity(e);
      },
    },
  },
};
