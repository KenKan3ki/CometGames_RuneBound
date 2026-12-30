// Runebound Rogue: a hit that flips a coin.
export default {
  id: "lucky_coin",
  type: "spell",
  kind: "strike",
  cls: "rogue",
  only: "dagger",
  shapes: ["strike"], does: ["damage", "hits"],   // which runes work on it (engine/runes.js)
  name: "Lucky Coin",
  description: "Flip a coin with every good hit. Both sides are lucky.",
  level: 9,
  charge: 5,
  icon: { art16: true, glyph: [], colors: ["#ffd040", "#a06a10"] },   // art_scripts/scroll_redesign/pictures
  recipe: ["minecraft:paper", "minecraft:gold_nugget", "minecraft:ender_pearl"],
  stats: [{ icon: "damage", value: "3 hearts", caption: "heads" }, { icon: "time", value: "2 points", caption: "tails" }],
  tools: {
    dagger: {
      text: "Heads: the mob you hit takes 3 more hearts. Tails: you get 2 combo points. It's an even chance.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(3), 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const at = v.up(e.location, 1.1), heads = Math.random() < 0.5;
        for (let k = 0; k < 6; k++) ctx.later(k, () => ctx.glow(v.up(at, 0.5 + Math.sin(k / 5 * Math.PI) * 0.8), "gold", { size: 0.22, life: 0.2 }));
        ctx.sound("random.orb", at, { volume: 0.6, pitch: 1.9 });
        if (heads) { ctx.apply(e, { damage: 6 }, ctx.flatDir, "steel"); ctx.burst(at, "gold", { count: 14, speed: 3.5, size: 0.14, life: 0.4 }); ctx.sound("random.anvil_land", at, { volume: 0.2, pitch: 1.8 }); }
        else ctx.addCombo(2);
        return ctx.hitEntity(e);
      },
    },
  },
};
