// Runebound Mage: a kill gives you mana.
export default {
  id: "mana_tap",
  type: "spell",
  kind: "guard",
  cls: "mage",
  only: "wand",
  shapes: ["aid"], does: [], noRunes: ["quicken"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Mana Tap",
  description: "Drink what's left of a mob's life and turn it into mana. Best on Kill a mob.",
  level: 18,
  charge: 2,
  subText: "gives half the mana",
  canCast: (ctx) => (ctx.freshKill() ? undefined : "No fresh kill"),
  icon: { art16: true, glyph: [], colors: ["#3a76d0", "#a4d2f8"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:lapis_lazuli", "minecraft:rotten_flesh"],
  stats: [{ icon: "mana", value: "8 mana", caption: "back" }, { icon: "time", value: "5 sec", caption: "after a kill" }],
  tools: {
    wand: {
      text: "Gives you 8 mana. On another trigger it needs a mob you killed in the last 5 seconds, and it works once for each kill.",
      cast(ctx) {
        const { v } = ctx, kill = ctx.freshKill();
        if (!kill) return undefined;
        const n = ctx.mod.sub ? 4 : 8;
        ctx.useKill(); ctx.gain(n);
        const from = v.up(kill.loc, 0.8);
        for (let k = 0; k < 4; k++) ctx.later(k * 2, () => { const to = v.up(ctx.player.location, 1.1), at = v.add(from, v.scale(v.sub(to, from), (k + 1) / 4)); ctx.glow(at, "arcane", { size: 0.3 - k * 0.03, life: 0.4 }); ctx.swirl(at, "arcane", { radius: 0.3, count: 8, speed: 1.4, size: 0.12, life: 0.4 }); });
        ctx.sound("random.orb", ctx.player.location, { volume: 0.5, pitch: 0.8 });
        ctx.later(7, () => ctx.sound("beacon.power", ctx.player.location, { volume: 0.3, pitch: 1.9 }));
        ctx.notify(`§b+${n} mana`, 30);
        return { point: from };
      },
    },
  },
};
