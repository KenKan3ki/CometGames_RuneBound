// Runebound Rogue: a second stab right after your hit, for one more combo point.
export default {
  id: "quick_stab",
  type: "spell",
  cls: "rogue",
  only: "dagger",
  shapes: ["strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  name: "Quick Stab",
  description: "A second, quicker stab with the other hand. It gives a combo point too. Best on Hit a mob, so every hit counts twice.",
  level: 3,
  cost: 10,
  icon: { art16: true, glyph: [], colors: ["#8b9199", "#eef1f3"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:flint", "minecraft:flint"],
  stats: [{ icon: "damage", value: "1 heart", caption: "damage" }, { icon: "damage", value: "+1", caption: "combo" }, { icon: "reach", value: "3 blocks", caption: "reach" }],
  tools: {
    dagger: {
      text: "Stabs the mob you hit, or the one in front of you up to 3 blocks away, for 1 heart and gives 1 combo point.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(3), 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        ctx.apply(e, { damage: 2 }, ctx.flatDir, "steel");
        ctx.addCombo(1);
        const at = v.up(e.location, 1.1), side = v.rotY(ctx.flatDir, 70);
        for (let k = -2; k <= 2; k++) ctx.glow(v.add(at, v.scale(side, k * 0.22)), "steel", { size: 0.2 - Math.abs(k) * 0.04, life: 0.22 });
        ctx.sound("item.spear.attack_miss", at, { volume: 0.6, pitch: 1.9 });
        return ctx.hitEntity(e);
      },
    },
  },
};
