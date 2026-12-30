// Runebound Vanguard: slower, but nothing is wasted.
export default {
  id: "oath",
  type: "spell",
  kind: "active",
  cls: "vanguard",
  only: "mace",
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  name: "Oath",
  description: "Swear that you won't move. Your feet get heavy, and every hit you take turns into more Resolve.",
  level: 29,
  cost: 20,
  canCast: (ctx) => (ctx.pressed || !ctx.isOn("oath") ? undefined : "~still sworn"),
  icon: { art16: true, glyph: [], colors: ["#1e4f96", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:paper"],
  stats: [{ icon: "mana", value: "twice", caption: "Resolve" }, { icon: "time", value: "12 sec", caption: "lasts" }],
  tools: {
    mace: {
      text: "For 12 seconds, hits on you give you twice the Resolve, and you have Slowness I.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, end = ctx.lasts(240);
        ctx.turnOn("oath", end);
        ctx.effect(p, "slowness", 240, 0);
        const seal = (life) => { const c = v.up(p.location, 0.08); for (let k = 0; k < 14; k++) { const a = k * Math.PI / 7; ctx.glow(v.add(c, { x: Math.cos(a), y: 0, z: Math.sin(a) }), "steel", { size: 0.17, life, color: [0.35, 0.55, 0.95] }); } for (let d = -2; d <= 2; d++) { ctx.glow(v.add(c, { x: d * 0.3, y: 0.01, z: 0 }), "gold", { size: 0.15, life }); ctx.glow(v.add(c, { x: 0, y: 0.01, z: d * 0.3 }), "gold", { size: 0.15, life }); } };   // a seal on the ground under you
        ctx.during("oath_fx", end, 10, () => seal(0.55));
        ctx.burst(v.up(p.location, 1.1), "gold", { count: 18, speed: 3, size: 0.15 });
        ctx.sound("random.anvil_use", p.location, { volume: 0.5, pitch: 0.7 }); ctx.sound("beacon.activate", p.location, { volume: 0.7, pitch: 0.7 });
        ctx.notify("§9Sworn: §7hits give twice the Resolve", 40);
        return { point: v.up(p.location, 1) };
      },
    },
  },
};
