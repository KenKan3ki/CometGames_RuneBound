// Runebound Necromancer: curse a mob so it takes more from you and your risen, and pays souls when it dies.
export default {
  id: "curse",
  type: "spell",
  kind: "active",
  cls: "necromancer",
  only: "scythe",
  shapes: ["strike"], does: ["reach", "lasts"],   // which runes work on it (engine/runes.js)
  subText: ["lasts half as long", "pays half the souls"],
  element: "shadow",
  name: "Curse",
  description: "Curse the mob you look at. It takes more damage from you and your risen, and you get souls if it dies cursed.",
  level: 6,
  cost: 3,
  icon: { art16: true, glyph: [], colors: ["#7a3fae", "#ecfffc"] },
  recipe: ["minecraft:paper", "minecraft:fermented_spider_eye"],
  stats: [{ icon: "damage", value: "+50%", caption: "damage" }, { icon: "time", value: "8 sec", caption: "cursed" }, { icon: "reach", value: "24 blocks", caption: "reach" }],
  tools: {
    scythe: {
      text: "The mob you look at (up to 24 blocks away) is cursed for 8 seconds. It takes 50% more damage from you and your risen, and gets Weakness. If it dies while cursed, you get 3 more souls.",
      cast(ctx) {
        const e = ctx.fromImpact ? ctx.nearest(3) : ctx.ray(ctx.reach(24)).entity;
        if (!e || !ctx.isFoe(e)) { ctx.warn("§7Look at a mob to curse it", 30); return; }
        ctx.curse(e, ctx.lasts(160));
        ctx.effect(e, "weakness", 160, 0);
        const at = ctx.v.up(e.location, 1);
        ctx.wave(at, "void", { radius: 0.6, count: 24, speed: 1.5, size: 0.14, life: 0.8 });
        for (let k = 1; k <= 7; k++) ctx.later(k * 20, () => { if (e.isValid) ctx.rise(e.location, "void", { count: 4, radius: 0.5, size: 0.1, life: 0.6 }); });
        ctx.sound("mob.evocation_illager.prepare_wololo", at, { volume: 0.8, pitch: 0.6 });
        return { entity: e, point: at };
      },
    },
  },
};
