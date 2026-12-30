// Runebound Cleric: a hit that burns.
export default {
  id: "sunbrand",
  type: "spell",
  kind: "strike",
  cls: "cleric",
  only: "sceptre",
  shapes: ["strike"], does: ["damage", "hits"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Sunbrand",
  description: "Your hit burns the mark of the sun into a mob. The undead feel it most.",
  level: 9,
  charge: 5,
  icon: { art16: true, glyph: [], colors: ["#ffb020", "#fff2b0"] },   // art_scripts/scroll_redesign/pictures
  recipe: ["minecraft:paper", "minecraft:gold_ingot", "minecraft:blaze_powder"],
  stats: [{ icon: "time", value: "4 sec", caption: "burning" }, { icon: "damage", value: "2 hearts", caption: "to undead" }],
  tools: {
    sceptre: {
      text: "Sets the mob you hit on fire for 4 seconds. Undead like zombies and skeletons take 2 more hearts at once.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(4), 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const at = v.up(e.location, 1.1);
        ctx.apply(e, { burn: 4, ...(ctx.isUndead(e) ? { damage: 2 } : {}) }, ctx.flatDir, "holy");   // holy damage is doubled on undead
        ctx.wave(at, "fire", { radius: 0.5, count: 18, speed: 0.6, size: 0.17, life: 0.6 });
        for (let k = 0; k < 8; k++) ctx.glow(v.add(at, v.scale(v.rotY(ctx.flatDir, k * 45), 0.9)), "holy", { size: 0.18, life: 0.5 });
        ctx.sound("mob.blaze.shoot", at, { volume: 0.6, pitch: 1.3 });
        ctx.sound("random.orb", at, { volume: 0.4, pitch: 0.7 });
        return ctx.hitEntity(e);
      },
    },
  },
};
