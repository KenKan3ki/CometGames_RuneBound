// Runebound Mage: the elements answer each other louder.
export default {
  id: "elemental_surge",
  type: "spell",
  kind: "active",
  cls: "mage",
  only: "wand",
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Elemental Surge",
  description: "Fire, frost, water and storm run through you all at once. When two elements meet on a mob, they do more, and some of it comes back to you.",
  level: 38,
  cost: 40,
  canCast: (ctx) => (ctx.pressed || !ctx.isOn("surge") ? undefined : "~still on"),
  icon: { art16: true, glyph: [], colors: ["#f0821e", "#7ab8f5"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:blaze_powder", "minecraft:snowball", "minecraft:redstone"],
  stats: [{ icon: "damage", value: "+50%", caption: "reactions" }, { icon: "mana", value: "5 mana", caption: "a reaction" }, { icon: "time", value: "10 sec", caption: "lasts" }],
  tools: {
    wand: {
      text: "For 10 seconds, your reactions (Melt, Shocked, Shatter, Blast...) deal 50% more damage, and each one gives you 5 mana.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, end = ctx.lasts(200), four = ["fire", "frost", "storm", "water"];
        ctx.turnOn("surge", end);
        ctx.during("surge_fx", end, 5, (k) => { for (let j = 0; j < 4; j++) { const a = k * 0.55 + j * Math.PI / 2; ctx.glow(v.add(p.location, { x: Math.cos(a) * 0.95, y: 0.6 + ((k + j) % 6) * 0.2, z: Math.sin(a) * 0.95 }), four[j], { size: 0.24, life: 0.4 }); } });
        four.forEach((el, j) => ctx.later(j * 3, () => { ctx.wave(v.up(p.location, 0.3 + j * 0.45), el, { radius: 0.4, count: 20, speed: 4, size: 0.17, life: 0.4 }); ctx.sound("beacon.power", p.location, { volume: 0.5, pitch: 1 + j * 0.25 }); }));
        ctx.notify("§dReactions hit harder", 40);
        return { point: v.up(p.location, 1) };
      },
    },
  },
};
