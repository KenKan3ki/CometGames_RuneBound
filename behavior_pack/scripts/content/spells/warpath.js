// Runebound Barbarian: don't stop now.
export default {
  id: "warpath",
  type: "spell",
  kind: "active",
  cls: "barbarian",
  only: "axe",
  shapes: ["aid", "move"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  name: "Warpath",
  description: "You run at them, and the more you hit, the longer you run.",
  level: 38,
  cost: 40,
  canCast: (ctx) => (ctx.pressed || !ctx.isOn("warpath") ? undefined : "~still on it"),
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#f0821e"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:sugar", "minecraft:redstone", "minecraft:leather"],
  stats: [{ icon: "time", value: "10 sec", caption: "Speed II" }],
  tools: {
    axe: {
      text: "Speed II for 10 seconds. Each hit with your axe adds half a second.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, end = ctx.lasts(200), start = ctx.now;
        ctx.turnOn("warpath", end);
        ctx.effect(p, "speed", 200, 1);
        let until = start + end;
        ctx.onEachHit("warpath", end + 400, () => {
          if (until <= ctx.now) return;
          until += 10; ctx.turnOn("warpath", until - ctx.now);
          try { p.addEffect("speed", until - ctx.now, { amplifier: 1, showParticles: false }); } catch { /* left */ }
          ctx.rise(p.location, "fire", { count: 5, radius: 0.4, size: 0.14, life: 0.5 });
        });
        const trail = () => { if (until <= ctx.now) return; const at = p.location; ctx.glow(v.up(at, 0.1), "fire", { size: 0.34, life: 0.7, color: [1, 0.3, 0.08] }); ctx.later(4, trail); };   // burning footsteps
        trail();
        ctx.wave(v.up(p.location, 0.2), "fire", { radius: 0.5, count: 28, speed: 5, size: 0.18, life: 0.4 });
        ctx.sound("raid.horn", p.location, { volume: 0.4, pitch: 1.5 }); ctx.sound("mob.ravager.roar", p.location, { volume: 0.5, pitch: 1.4 });
        return { point: v.up(p.location, 1) };
      },
    },
  },
};
