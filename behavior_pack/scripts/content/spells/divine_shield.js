// Runebound Cleric: no.
export default {
  id: "divine_shield",
  type: "spell",
  cls: "cleric",
  only: "sceptre",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["lasts"], noRunes: ["twin"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Divine Shield",
  description: "A ball of golden light closes around you, and for a moment the world can't touch you. Made for armor, on Low health.",
  level: 47,
  cost: 60,
  canCast: (ctx) => (!ctx.inTrouble ? "~you're fine" : ctx.pressed || !ctx.running("divine_shield") ? undefined : "~still closed"),
  icon: { art16: true, glyph: [], colors: ["#ffd64f", "#fffdf4"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:gold_block", "minecraft:glass"],
  stats: [{ icon: "heal", value: "no damage", caption: "at all" }, { icon: "time", value: "4 sec", caption: "lasts" }],
  tools: {
    sceptre: {
      text: "For 4 seconds nothing can hurt you, and Poison, Wither, fire and other bad effects end. You can still hit and heal. Set off by a hit or a kill, it waits until you're under half health.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, end = ctx.lasts(80);
        ctx.cure(p);
        try { p.addEffect("resistance", end, { amplifier: 4, showParticles: false }); p.addEffect("fire_resistance", end, { amplifier: 0, showParticles: false }); } catch { /* left */ }
        ctx.during("divine_shield", end, 4, (k) => {   // a closed ball, turning
          const c = v.up(p.location, 1);
          for (let h = -2; h <= 2; h++) { const y = h * 0.52, w = Math.sqrt(Math.max(0.05, 1.96 - y * y)) * 0.92, n = 5 + (2 - Math.abs(h)) * 2; for (let j = 0; j < n; j++) { const a = j * 6.283 / n + k * 0.12 * (h % 2 ? 1 : -1); ctx.glow(v.add(c, { x: Math.cos(a) * w, y, z: Math.sin(a) * w }), (j + h) % 3 ? "gold" : "holy", { size: 0.2, life: 0.26 }); } }
          if (k % 5 === 0) ctx.sound("beacon.ambient", p.location, { volume: 0.8, pitch: 1.4 });
        });
        ctx.wave(v.up(p.location, 1), "gold", { radius: 0.4, count: 40, speed: 7, size: 0.22, life: 0.4 });
        ctx.sound("random.totem", p.location, { volume: 0.5, pitch: 1.6 }); ctx.sound("beacon.power", p.location, { volume: 1, pitch: 1.4 });
        ctx.later(end + 1, () => { if (!ctx.running("divine_shield")) { ctx.burst(v.up(p.location, 1), "gold", { count: 26, speed: 5, size: 0.17 }); ctx.sound("random.glass", p.location, { volume: 0.6, pitch: 1.6 }); } });
        ctx.notify("§6Nothing can touch you", 40);
        return { point: v.up(p.location, 1) };
      },
    },
  },
};
