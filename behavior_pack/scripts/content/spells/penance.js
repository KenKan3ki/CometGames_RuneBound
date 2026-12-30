// Runebound Cleric: whoever hits you is punished from above.
export default {
  id: "penance",
  type: "spell",
  cls: "cleric",
  only: "sceptre",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Penance",
  description: "Light strikes the mob that hit you, wherever it stands. Undead take double. Made for armor, on Get hurt.",
  level: 8,
  cost: 8,
  canCast: (ctx) => (ctx.trigger !== "hurt" || ctx.event?.by?.isValid ? undefined : "~nothing hit you: a fall, fire..."),
  icon: { art16: true, glyph: [], colors: ["#e6a817", "#d4372f"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:gold_nugget", "minecraft:iron_nugget"],
  stats: [{ icon: "damage", value: "1.5 hearts", caption: "damage" }, { icon: "damage", value: "3 hearts", caption: "to undead" }, { icon: "reach", value: "8 blocks", caption: "reach" }],
  tools: {
    sceptre: {
      text: "The mob that hit you takes 1.5 hearts, undead 3 hearts. On a weapon, it strikes the mob you look at, up to 8 blocks away.",
      cast(ctx) {
        const { v } = ctx, e = ctx.attacker(ctx.reach(8));
        if (!e) { ctx.warn("§7No mob in front of you"); return undefined; }
        const at = v.up(e.location, 0.9);
        ctx.streak(v.up(at, 6), at, "gold", { step: 0.25, size: 0.2, life: 0.3, which: "core" });
        ctx.wave(v.up(e.location, 0.15), "holy", { radius: 0.4, count: 20, speed: 2.5, size: 0.15, life: 0.4 });
        ctx.apply(e, { damage: 3 }, v.sub(e.location, ctx.player.location), "holy");
        ctx.sound("beacon.power", at, { volume: 0.7, pitch: 1.9 });
        return ctx.hitEntity(e);
      },
    },
  },
};
