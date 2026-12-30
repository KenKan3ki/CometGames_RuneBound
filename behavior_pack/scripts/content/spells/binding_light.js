// Runebound Cleric: rings of light that hold a mob where it stands.
export default {
  id: "binding_light",
  type: "spell",
  kind: "active",
  cls: "cleric",
  only: "sceptre",
  shapes: ["strike"], does: ["hits", "reach"], noRunes: ["force", "pull"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Binding Light",
  description: "Rings of light close around a mob and hold it where it stands. Undead are held twice as long.",
  level: 12,
  cost: 18,
  icon: { art16: true, glyph: [], colors: ["#e6a817", "#fffdf4"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:gold_nugget", "minecraft:string"],
  stats: [{ icon: "time", value: "2.5 sec", caption: "held" }, { icon: "time", value: "5 sec", caption: "undead" }, { icon: "reach", value: "14 blocks", caption: "reach" }],
  tools: {
    sceptre: {
      text: "The mob you look at, up to 14 blocks away, can't move for 2.5 seconds, or 5 seconds if it's undead. It can still hit what stands next to it.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(14), 0.85);
        if (!e) { ctx.warn("§7Look at a mob to hold it"); return undefined; }
        const long = ctx.isUndead(e) ? 100 : 50, end = ctx.lasts(long);
        ctx.streak(ctx.origin, v.up(e.location, 1), "gold", { step: 0.35, size: 0.12 });
        ctx.apply(e, { effects: [["slowness", long, 6]] }, ctx.dir, "holy");
        for (let t = 0; t < end; t += 5) ctx.later(t + 1, () => { if (e.isValid) for (const h of [0.4, 1.1]) ctx.wave(v.up(e.location, h), "gold", { radius: 0.75, count: 14, speed: 0.02, size: 0.13, life: 0.32 }); });
        ctx.sound("beacon.power", e.location, { volume: 0.7, pitch: 1.5 });
        ctx.sound("armor.equip_chain", e.location, { volume: 1, pitch: 1.3 });
        return ctx.hitEntity(e);
      },
    },
  },
};
