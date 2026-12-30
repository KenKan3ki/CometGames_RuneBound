// Runebound Cleric: when it's darkest, a hand.
export default {
  id: "guiding_hand",
  type: "spell",
  cls: "cleric",
  only: "sceptre",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["heal", "lasts", "one"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Guiding Hand",
  description: "When you're about to fall, a hand of light holds you up. Made for armor, on Low health.",
  level: 18,
  cost: 35,
  canCast: (ctx) => (ctx.inTrouble ? undefined : "~you're fine"),
  icon: { art16: true, glyph: [], colors: ["#ffd64f", "#fffdf4"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:gold_ingot", "minecraft:glistering_melon_slice"],
  stats: [{ icon: "heal", value: "4 hearts", caption: "healed" }, { icon: "heal", value: "2 hearts", caption: "shield" }, { icon: "time", value: "20 sec", caption: "shield" }],
  tools: {
    sceptre: {
      text: "Heals you 4 hearts and gives you 2 extra hearts (Absorption I) for 20 seconds. Set off by a hit or a kill, it waits until you're under half health.",
      cast(ctx) {
        const { v } = ctx;
        for (const p of ctx.targets(ctx.player)) {
          ctx.heal(p, 8); ctx.shield(p, 1, 20);
          const palm = () => v.up(p.location, 2.6);
          for (let t = 0; t < 24; t += 4) ctx.later(t + 1, () => { if (!p.isValid) return; const c = palm(); for (let f = -2; f <= 2; f++) for (let k = 0; k < 3; k++) ctx.glow(v.add(c, { x: f * 0.22, y: 0.35 - k * (f === -2 ? 0.12 : 0.26), z: 0 }), "gold", { size: 0.17, life: 0.3 }); });   // an open hand over you
          ctx.streak(v.up(p.location, 5), v.up(p.location, 0.3), "holy", { step: 0.4, size: 0.24 });
          ctx.rise(p.location, "holy", { count: 24, radius: 0.7, size: 0.15, life: 1.2 });
        }
        ctx.sound("beacon.activate", ctx.player.location, { volume: 0.8, pitch: 1.7 });
        ctx.sound("note.chime", ctx.player.location, { volume: 1, pitch: 0.8 });
        return { point: v.up(ctx.player.location, 1) };
      },
    },
  },
};
