// Runebound Fighter: an answer to a hit.
export default {
  id: "riposte",
  type: "spell",
  cls: "fighter",
  only: "sword",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  name: "Riposte",
  description: "Strike back at the mob that just hit you. Made for armor, on Get hurt: it goes off by itself.",
  level: 3,
  cost: 1,
  canCast: (ctx) => (ctx.trigger !== "hurt" || (ctx.event?.by?.isValid && ctx.near(ctx.event.by, ctx.reach(4.5))) ? undefined : "~what hit you is out of reach"),
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#eef1f3"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:iron_nugget", "minecraft:stick"],
  stats: [{ icon: "damage", value: "2.5 hearts", caption: "damage" }, { icon: "reach", value: "4 blocks", caption: "reach" }],
  tools: {
    sword: {
      text: "The mob that hit you takes about 2.5 hearts if it's within 4 blocks. On a weapon, it strikes the mob in front of you.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(4), 0.4);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const dir = v.sub(e.location, ctx.player.location);
        ctx.with({ dir: v.norm(dir) }).slash("steel", "diagonal", 3.5);
        ctx.sound("item.shield.block", ctx.player.location, { volume: 0.5, pitch: 1.6 });
        ctx.sound("item.spear.attack_miss", e.location, { volume: 0.9, pitch: 1.2 });
        ctx.apply(e, { damage: 4, knock: 0.35 }, dir, "steel");
        ctx.burst(v.up(e.location, 1.1), "steel", { count: 10, speed: 3.5, size: 0.13 });
        return ctx.hitEntity(e);
      },
    },
  },
};
