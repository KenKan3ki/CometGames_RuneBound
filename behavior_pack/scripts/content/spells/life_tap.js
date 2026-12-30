// Runebound Necromancer: hearts for souls.
export default {
  id: "life_tap",
  type: "spell",
  kind: "active",
  cls: "necromancer",
  only: "scythe",
  shapes: ["aid"], does: [], noRunes: ["quicken", "steady", "twin"],   // which runes work on it (engine/runes.js)
  subText: ["takes 1 heart", "gives 1.5 souls"],
  element: "shadow",
  name: "Life Tap",
  description: "Cut your own life short to get souls when nothing is dying around you.",
  level: 12,
  cost: 0,
  canCast: (ctx) => { const souls = ctx.resource(), hp = ctx.healthOf(); return souls.have > souls.max - 1 ? (ctx.pressed ? "You can't hold more souls" : "~full") : hp.have <= (ctx.pressed ? 5 : hp.max / 2) ? (ctx.pressed ? "Not enough health" : "~too hurt") : undefined; },
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#2aaab4"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:redstone"],
  stats: [{ icon: "heal", value: "2 hearts", caption: "cost" }, { icon: "mana", value: "3 souls", caption: "you get" }],
  tools: {
    scythe: {
      text: "You lose 2 hearts and get 3 souls. You need more than 2.5 hearts for it.",
      cast(ctx) {
        const { v } = ctx, me = v.up(ctx.player.location, 1);
        ctx.payHealth(4); ctx.gain(3);
        ctx.burst(me, "shadow", { count: 14, speed: 2.5, size: 0.12, color: [0.8, 0.05, 0.08] });
        for (let k = 0; k < 3; k++) ctx.later(k * 4 + 2, () => { const at = ctx.player.location, a = k * 2.1; ctx.streak(v.add(at, { x: Math.cos(a) * 1.4, y: 1.8, z: Math.sin(a) * 1.4 }), v.up(at, 1), "void", { step: 0.2, size: 0.17, color: [0.5, 0.94, 0.93] }); ctx.sound("random.orb", at, { volume: 0.5, pitch: 0.6 + k * 0.15 }); });   // three souls come in
        ctx.sound("game.player.hurt", me, { volume: 0.7, pitch: 0.8 });
        ctx.notify("§3+3 souls", 30);
        return { point: me };
      },
    },
  },
};
