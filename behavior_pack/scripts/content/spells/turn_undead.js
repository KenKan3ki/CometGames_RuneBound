// Runebound Cleric: undead can't stand to be near you.
export default {
  id: "turn_undead",
  type: "spell",
  kind: "active",
  cls: "cleric",
  only: "sceptre",
  shapes: ["area"], does: ["damage", "hits", "radius"], noRunes: ["pull"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Turn Undead",
  description: "Hold up your sceptre, and every undead mob around you is burned and thrown back. Other mobs don't care.",
  level: 15,
  cost: 25,
  canCast: (ctx) => (ctx.pressed || ctx.mobsNear(ctx.here, 9).some((e) => ctx.isUndead(e)) ? undefined : "~no undead near"),
  icon: { art16: true, glyph: [], colors: ["#ffd64f", "#55a036"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:gold_ingot", "minecraft:rotten_flesh"],
  stats: [{ icon: "damage", value: "4 hearts", caption: "to undead" }, { icon: "time", value: "5 sec", caption: "weakened" }, { icon: "area", value: "8 blocks", caption: "area" }],
  tools: {
    sceptre: {
      text: "Undead within 8 blocks take 4 hearts, are thrown back and get Weakness for 5 seconds. Nothing happens to mobs that aren't undead.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.area(8);
        for (let k = 0; k < 2; k++) ctx.later(k * 4, () => ctx.wave(v.up(me, 0.6), "holy", { radius: 0.6, count: 44, speed: r * 1.7, size: 0.2, life: 0.55 }));
        for (let k = 0; k < 5; k++) ctx.glow(v.up(me, 1.6 + k * 0.35), "gold", { size: 0.32 - k * 0.04, life: 0.6 });
        ctx.sound("beacon.activate", me, { volume: 0.9, pitch: 1.4 });
        ctx.sound("note.bell", me, { volume: 1, pitch: 0.7 });
        let first;
        for (const e of ctx.mobsNear(me, r)) {
          if (!ctx.isUndead(e)) continue;
          ctx.apply(e, { damage: 4, knock: 1.2, up: 0.25, effects: [["weakness", 100, 0]] }, v.sub(e.location, me), "holy");
          ctx.burst(v.up(e.location, 1), "holy", { count: 10, speed: 3, size: 0.15 });
          first ??= e;
        }
        if (!first && ctx.pressed) ctx.warn("§7No undead near you");
        return ctx.hitEntity(first) ?? { point: v.up(me, 1) };
      },
    },
  },
};
