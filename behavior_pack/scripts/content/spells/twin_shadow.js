// Runebound Rogue: it does what you do, a moment later.
export default {
  id: "twin_shadow",
  type: "spell",
  kind: "active",
  cls: "rogue",
  only: "dagger",
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  name: "Twin Shadow",
  description: "Your shadow gets up and draws a dagger of its own. Whatever you hit, it hits too.",
  level: 44,
  cost: 40,
  canCast: (ctx) => (ctx.pressed || !ctx.running("twin_shadow") ? undefined : "~still beside you"),
  icon: { art16: true, glyph: [], colors: ["#c4cbd2", "#2b1d3f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:ink_sac", "minecraft:ink_sac", "minecraft:iron_nugget"],
  stats: [{ icon: "damage", value: "half", caption: "of your hit" }, { icon: "time", value: "10 sec", caption: "lasts" }],
  tools: {
    dagger: {
      text: "For 10 seconds, each hit of your dagger is repeated by your shadow a moment later, for half its damage. Your skills aren't repeated.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, end = ctx.lasts(200), dark = [0.14, 0.08, 0.22];
        const body = [[0, 1.65], [0, 1.25], [0, 0.85], [-0.28, 1.15], [0.28, 1.15], [-0.14, 0.4], [0.14, 0.4]];
        ctx.onSwing("twin_shadow", end, (mob, damage) => ctx.later(5, () => {
          if (!mob.isValid) return;
          const at = v.up(mob.location, 1), side = v.rotY(v.flat(p.getViewDirection()), 90);
          ctx.streak(v.add(at, v.add(v.scale(side, 1.1), { x: 0, y: 0.7, z: 0 })), v.add(at, v.add(v.scale(side, -1.1), { x: 0, y: -0.5, z: 0 })), "shadow", { step: 0.16, size: 0.3, life: 0.3, color: dark });
          ctx.burst(at, "ender", { count: 6, speed: 3, size: 0.13 }); ctx.sound("item.spear.attack_miss", at, { volume: 0.7, pitch: 0.7 });
          ctx.addTo(mob, damage * 0.5);
        }));
        ctx.during("twin_shadow", end, 4, () => { const d = v.flat(p.getViewDirection()), side = v.rotY(d, 90), c = v.add(v.add(p.location, v.scale(d, -0.5)), v.scale(side, 0.85)); for (const [x, y] of body) ctx.glow(v.add(v.up(c, y), v.scale(side, x)), "shadow", { size: 0.34, life: 0.28, color: dark }); });   // it stands beside you
        ctx.smoke(v.up(p.location, 0.6), "shadow", { count: 16, speed: 1.4, size: 0.34, radius: 0.8, color: dark });
        ctx.sound("mob.endermen.portal", p.location, { volume: 0.6, pitch: 0.6 }); ctx.sound("armor.equip_leather", p.location, { volume: 1, pitch: 0.6 });
        ctx.notify("§5Your shadow fights beside you", 40);
        return { point: v.up(p.location, 1) };
      },
    },
  },
};
