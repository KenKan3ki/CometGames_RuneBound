// Runebound Rogue: poison on your dagger for a while.
export default {
  id: "poisoned_blade",
  type: "spell",
  kind: "active",
  cls: "rogue",
  only: "dagger",
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  element: "poison",
  name: "Poisoned Blade",
  description: "Coat your dagger in poison. For a while, every hit poisons the mob.",
  level: 12,
  cost: 20,
  canCast: (ctx) => (ctx.stillOn("eachHit", "poison_blade") > 40 && !ctx.pressed ? "~still on" : undefined),
  icon: { art16: true, glyph: [], colors: ["#55a036", "#b4e470"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:spider_eye", "minecraft:flint"],
  stats: [{ icon: "time", value: "10 sec", caption: "lasts" }, { icon: "time", value: "3 sec", caption: "poison" }],
  tools: {
    dagger: {
      text: "For 10 seconds, your melee hits give Poison I for 3 seconds. Poison can't take a mob's last bit of health.",
      cast(ctx) {
        const { v } = ctx, hand = () => v.add(v.up(ctx.player.location, 1.1), v.add(v.scale(ctx.player.getViewDirection(), 0.6), { x: 0, y: -0.2, z: 0 }));
        ctx.onEachHit("poison_blade", ctx.lasts(200), (mob, c) => {
          try { mob.addEffect("poison", 60, { amplifier: 0 }); } catch { /* immune */ }
          c.burst(v.up(mob.location, 1.1), "poison", { count: 9, speed: 2.5, size: 0.13, gravity: -5 });
          c.sound("mob.slime.squish", mob.location, { volume: 0.4, pitch: 1.6 });
        });
        for (let t = 0; t < ctx.lasts(200); t += 10) ctx.later(t + 1, () => ctx.glow(hand(), "poison", { size: 0.13, life: 0.5, shape: "drop" }));
        ctx.swirl(ctx.player.location, "poison", { radius: 0.6, count: 14, speed: 2, size: 0.14, life: 0.6, gravity: 2 });
        ctx.sound("random.potion.brewed", ctx.player.location, { volume: 0.8, pitch: 1.3 });
        ctx.notify("§2Your dagger drips with poison", 40);
        return { point: v.up(ctx.player.location, 1) };
      },
    },
  },
};
