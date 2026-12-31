// Runebound Barbarian: hurting them heals you.
export default {
  id: "bloodlust",
  type: "spell",
  kind: "active",
  cls: "barbarian",
  only: "axe",
  shapes: ["aid"], does: ["heal", "lasts"],   // which runes work on it (engine/runes.js)
  sub: { healMult: 1 }, subText: "lasts half as long",
  name: "Bloodlust",
  description: "For a while, every wound you make closes one of yours.",
  level: 22,
  cost: 25,
  canCast: (ctx) => (ctx.pressed || ctx.stillOn("onDealt", "bloodlust") <= 20 ? undefined : "~still on"),
  icon: { art16: true, glyph: [], colors: ["#8e1a1a", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:redstone", "minecraft:rotten_flesh"],
  stats: [{ icon: "heal", value: "10%", caption: "of damage" }, { icon: "time", value: "8 sec", caption: "lasts" }],
  tools: {
    axe: {
      text: "For 8 seconds, you're healed for 10% of the damage you deal, with your axe and with your skills.",
      cast(ctx) {
        const { v } = ctx, end = ctx.lasts(160), red = [0.85, 0.06, 0.08], p = ctx.player;
        ctx.onDealt("bloodlust", end, (mob, damage, c, plain) => {
          c.heal(p, plain * 0.1);
          if (mob?.isValid) ctx.streak(v.up(mob.location, 1), v.up(p.location, 1), "fire", { step: 0.4, size: 0.12, color: red });
        });
        for (let t = 0; t < end; t += 14) ctx.later(t + 1, () => ctx.rise(p.location, "fire", { count: 4, radius: 0.5, size: 0.13, life: 0.6, color: red }));
        ctx.wave(v.up(p.location, 1), "fire", { radius: 1.6, count: 24, speed: -2.4, size: 0.16, life: 0.5, color: red });   // it all runs to you
        ctx.sound("mob.ravager.roar", p.location, { volume: 0.5, pitch: 1.2 });
        ctx.notify("§cYou're out for blood", 40);
        return { point: v.up(p.location, 1) };
      },
    },
  },
};
