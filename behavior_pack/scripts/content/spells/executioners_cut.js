// Runebound Fighter: save it for the end.
export default {
  id: "executioners_cut",
  type: "spell",
  kind: "active",
  cls: "fighter",
  only: "sword",
  shapes: ["strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  name: "Executioner's Cut",
  description: "One slow, heavy cut. It's a good hit on any mob, and a terrible one on a mob that's nearly dead.",
  level: 33,
  cost: 2,
  icon: { art16: true, glyph: [], colors: ["#8e1a1a", "#c4cbd2"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:iron_ingot", "minecraft:coal"],
  stats: [{ icon: "damage", value: "3.5 hearts", caption: "damage" }, { icon: "damage", value: "10.5", caption: "if it's low" }, { icon: "reach", value: "4 blocks", caption: "reach" }],
  tools: {
    sword: {
      text: "The mob you look at, up to 4 blocks away, takes 3.5 hearts, or 10.5 hearts if it has less than a quarter of its health left.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(4), 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const low = ctx.healthShare(e) < 0.25, at = v.up(e.location, 1);
        ctx.slash("steel", "chop", 4);
        ctx.streak(v.add(at, { x: 0, y: 2.2, z: 0 }), v.up(e.location, 0.2), low ? "fire" : "steel", { step: 0.16, size: low ? 0.36 : 0.26, life: 0.35, ...(low ? { color: [0.85, 0.06, 0.08] } : {}) });
        ctx.sound("game.player.attack.strong", at, { volume: 1, pitch: 0.6 }); ctx.sound("random.anvil_land", at, { volume: low ? 0.6 : 0.25, pitch: 0.8 });
        if (low) { ctx.burst(at, "fire", { count: 22, speed: 4.5, size: 0.14, color: [0.75, 0.05, 0.05] }); ctx.shake(0.2, 0.2); ctx.notify("§cExecuted", 25); }
        ctx.apply(e, { damage: low ? 21 : 7, knock: 0.3 }, ctx.flatDir, "steel");
        return ctx.hitEntity(e);
      },
    },
  },
};
