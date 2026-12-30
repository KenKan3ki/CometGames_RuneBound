// Runebound Ranger: poison on your next arrows.
export default {
  id: "venom_tips",
  type: "spell",
  kind: "active",
  cls: "ranger",
  only: "bow",
  shapes: ["aid"], does: ["lasts"], noRunes: ["steady"],   // which runes work on it (engine/runes.js)
  sub: { lastMult: 1 }, subText: "dips 3 arrows in place of 5",
  element: "poison",
  name: "Venom Tips",
  description: "Dip your arrows in venom. The next ones that hit poison what they hit, whether you shoot them or a skill does.",
  level: 24,
  cost: 25,
  canCast: (ctx) => (ctx.pressed || !ctx.tipsLeft() ? undefined : "~still dipped"),
  icon: { art16: true, glyph: [], colors: ["#55a036", "#b4e470"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:arrow", "minecraft:spider_eye"],
  stats: [{ icon: "time", value: "4 sec", caption: "poison" }, { icon: "damage", value: "5 arrows", caption: "poisoned" }, { icon: "time", value: "30 sec", caption: "to use" }],
  tools: {
    bow: {
      text: "Your next 5 arrows that hit within 30 seconds give Poison II for 4 seconds. Poison can't take a mob's last bit of health.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, long = ctx.lasts(80);
        ctx.tipArrows(ctx.half(5), 600, (mob, c, left) => {
          try { mob.addEffect("poison", long, { amplifier: 1 }); } catch { /* immune */ }
          ctx.burst(v.up(mob.location, 1.1), "poison", { count: 14, speed: 3, size: 0.15, gravity: -5 });
          ctx.sound("mob.slime.squish", mob.location, { volume: 0.7, pitch: 1.4 });
          ctx.notify(left ? `§2Venom Tips: §7${left} left` : "§2Venom Tips: §7that was the last one", 30);
        });
        const hand = v.add(v.up(p.location, 1.2), v.scale(p.getViewDirection(), 0.7));
        for (let k = 0; k < 5; k++) ctx.later(k * 3, () => { ctx.glow(v.add(hand, v.scale(v.rotY(ctx.flatDir, 90), (k - 2) * 0.16)), "poison", { size: 0.2, life: 0.8, shape: "drop" }); ctx.sound("bucket.fill_water", p.location, { volume: 0.25, pitch: 1.4 + k * 0.1 }); });
        ctx.notify("§2Your next 5 arrows are venomous", 40);
        return { point: v.up(p.location, 1) };
      },
    },
  },
};
