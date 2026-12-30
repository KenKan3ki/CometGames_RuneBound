// Runebound Vanguard: when it's nearly over, a wall goes up.
export default {
  id: "last_rampart",
  type: "spell",
  cls: "vanguard",
  only: "mace",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["heal", "lasts"],   // which runes work on it (engine/runes.js)
  name: "Last Rampart",
  description: "When you're about to fall, you stand like a wall instead. Made for armor, on Low health.",
  level: 24,
  cost: 40,
  canCast: (ctx) => (ctx.inTrouble ? undefined : "~you're fine"),
  icon: { art16: true, glyph: [], colors: ["#7c7f8a", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:cobblestone", "minecraft:cobblestone"],
  stats: [{ icon: "heal", value: "4 hearts", caption: "healed" }, { icon: "heal", value: "60%", caption: "less hurt" }, { icon: "time", value: "3 sec", caption: "lasts" }],
  tools: {
    mace: {
      text: "Heals 4 hearts, and you take 60% less damage (Resistance III) for 3 seconds. Set off by a hit or a kill, it waits until you're under half health.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location;
        for (const t of ctx.targets(ctx.player)) { ctx.heal(t, 8); ctx.effect(t, "resistance", 60, 2); }
        for (let row = 0; row < 4; row++) ctx.later(row * 2, () => { for (let k = 0; k < 12; k++) { const a = (k + (row % 2) / 2) * Math.PI / 6; if (row === 3 && k % 2) continue; ctx.glow(v.add(me, { x: Math.cos(a) * 1.3, y: 0.25 + row * 0.5, z: Math.sin(a) * 1.3 }), "steel", { size: 0.3, life: 1.3 - row * 0.1, shape: "chip" }); } ctx.sound("dig.stone", me, { volume: 0.9, pitch: 0.7 + row * 0.1 }); });   // a round tower, stone by stone
        ctx.rise(me, "gold", { count: 16, radius: 0.6, size: 0.14, life: 0.9, color: [1, 0.35, 0.4] });
        ctx.sound("item.shield.block", me, { volume: 1, pitch: 0.5 });
        return { point: v.up(me, 1) };
      },
    },
  },
};
