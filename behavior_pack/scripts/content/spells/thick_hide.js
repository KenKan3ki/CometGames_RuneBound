// Runebound Barbarian: too tough to care.
export default {
  id: "thick_hide",
  type: "spell",
  kind: "hybrid",
  cls: "barbarian",
  only: "axe",
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  name: "Thick Hide",
  description: "You grit your teeth, and your skin feels like leather. Hits hurt less, and poison is gone.",
  level: 18,
  cost: 20,
  charge: 4,
  canCast: (ctx) => (ctx.pressed || !ctx.running("thick_hide") ? undefined : "~still on"),
  icon: { art16: true, glyph: [], colors: ["#94612f", "#d8a860"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:leather", "minecraft:leather", "minecraft:leather"],
  stats: [{ icon: "time", value: "8 sec", caption: "lasts" }, { icon: "heal", value: "20%", caption: "less hurt" }],
  tools: {
    axe: {
      text: "You take 20% less damage (Resistance I) for 8 seconds. Poison and Wither end at once.",
      cast(ctx) {
        const { v } = ctx, brown = [0.55, 0.36, 0.2], p = ctx.player;
        let sick = false;
        for (const id of ["poison", "fatal_poison", "wither"]) { try { if (p.getEffect(id)) { p.removeEffect(id); sick = true; } } catch { /* unknown */ } }
        for (const t of ctx.targets(p)) ctx.effect(t, "resistance", 160, 0);
        ctx.during("thick_hide", ctx.lasts(160), 16, () => { for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ctx.glow(v.add(p.location, { x: Math.cos(a) * 0.6, y: 0.5 + (k % 3) * 0.45, z: Math.sin(a) * 0.6 }), "earth", { size: 0.17, life: 0.7, shape: "chip", color: brown }); } });
        ctx.debris(v.up(p.location, 0.9), "earth", { count: 12, speed: 3, size: 0.09, color: brown });
        if (sick) ctx.burst(v.up(p.location, 1.1), "poison", { count: 16, speed: 3, size: 0.14 });   // out it goes
        ctx.sound("armor.equip_leather", p.location, { volume: 1, pitch: 0.6 });
        ctx.sound("mob.ravager.stun", p.location, { volume: 0.4, pitch: 0.9 });
        return { point: v.up(p.location, 1) };
      },
    },
  },
};
