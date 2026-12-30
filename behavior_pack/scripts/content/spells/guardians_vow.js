// Runebound Vanguard: nobody falls while you stand.
export default {
  id: "guardians_vow",
  type: "spell",
  kind: "hybrid",
  cls: "vanguard",
  only: "mace",
  shapes: ["aid", "area"], does: ["radius", "lasts"], noRunes: ["linger"],   // which runes work on it (engine/runes.js)
  subAt: "you",
  name: "Guardian's Vow",
  description: "As long as you stand there, the others are hard to hurt, and every mob near you wants you first.",
  level: 41,
  cost: 50,
  charge: 6,
  canCast: (ctx) => (ctx.pressed || !ctx.running("vow") ? undefined : "~still standing"),
  icon: { art16: true, glyph: [], colors: ["#1e4f96", "#ffd64f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:gold_ingot"],
  stats: [{ icon: "heal", value: "40%", caption: "less hurt" }, { icon: "time", value: "10 sec", caption: "lasts" }, { icon: "area", value: "8 blocks", caption: "area" }],
  tools: {
    mace: {
      text: "For 10 seconds, you and your party within 8 blocks take 40% less damage (Resistance II), and mobs within 8 blocks are taunted.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, r = ctx.area(8);
        ctx.sound("beacon.activate", p.location, { volume: 1, pitch: 0.8 }); ctx.sound("item.shield.block", p.location, { volume: 1, pitch: 0.7 });
        ctx.during("vow", ctx.lasts(200), 20, (k) => {
          const me = p.location;
          for (const f of ctx.playersNear(me, r)) { try { f.addEffect("resistance", 30, { amplifier: 1, showParticles: false }); } catch { /* left */ } if (f.id !== p.id) ctx.streak(v.up(me, 1.2), v.up(f.location, 1), "gold", { step: 0.5, size: 0.12, life: 0.4 }); }
          for (const e of ctx.mobsNear(me, r)) if (e.typeId !== "minecraft:player") { ctx.taunt(e, 60); if (k === 0) { ctx.apply(e, {}, v.sub(e.location, me), "steel"); ctx.arrow(v.up(e.location, 2.2), "fire", { count: 2, color: [1, 0.25, 0.2] }); } }
          for (let j = 0; j < 20; j++) { const a = j * Math.PI / 10; ctx.glow(v.add(me, { x: Math.cos(a) * r * 0.95, y: 0.1, z: Math.sin(a) * r * 0.95 }), j % 2 ? "steel" : "gold", { size: 0.24, life: 1.05, ...(j % 2 ? { color: [0.35, 0.55, 0.95] } : {}) }); }
          for (let j = -3; j <= 3; j++) ctx.glow(v.add(v.up(me, 2.7 - Math.abs(j) * 0.02), { x: j * 0.12, y: -Math.abs(j) * 0.09, z: 0 }), "gold", { size: 0.16, life: 1.05 });
        });
        return { point: v.up(p.location, 1) };
      },
    },
  },
};
