// Runebound Mage: a hit that gives mana back.
export default {
  id: "mana_leech",
  type: "spell",
  kind: "strike",
  cls: "mage",
  only: "wand",
  shapes: ["strike"], does: [], noRunes: ["quicken"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Mana Leech",
  description: "Your hits drink a little mana out of what you strike.",
  level: 3,
  charge: 4,
  icon: { art16: true, glyph: [], colors: ["#3a76d0", "#bfe0ff"] },   // art_scripts/scroll_redesign/pictures
  recipe: ["minecraft:paper", "minecraft:redstone", "minecraft:lapis_lazuli"],
  stats: [{ icon: "mana", value: "6 mana", caption: "back" }],
  tools: {
    wand: {
      text: "Gives you 6 mana.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(4), 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const from = v.up(e.location, 1);
        ctx.gain(6);
        for (let k = 0; k < 5; k++) ctx.later(k, () => ctx.glow(v.add(from, v.scale(v.sub(v.up(ctx.player.location, 1.1), from), (k + 1) / 5)), "water", { size: 0.26 - k * 0.03, life: 0.35 }));
        ctx.later(5, () => ctx.sound("random.orb", ctx.player.location, { volume: 0.4, pitch: 1.5 }));
        return ctx.hitEntity(e);
      },
    },
  },
};
