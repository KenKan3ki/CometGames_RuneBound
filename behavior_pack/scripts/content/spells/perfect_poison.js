// Runebound Rogue: no cure, no mercy, no trace.
export default {
  id: "perfect_poison",
  type: "spell",
  kind: "active",
  cls: "rogue",
  only: "dagger",
  shapes: ["strike"], does: ["damage", "hits", "reach", "finisher"], noRunes: ["twin", "venom"],   // Twin would cost more than the whole bar; which runes work on it (engine/runes.js)
  subText: ["does half the damage", "uses up only half your combo points"],
  element: "poison",
  name: "Perfect Poison",
  description: "A finisher: spend all your combo points on one small cut. What's on the blade does the rest, down to the last bit of health.",
  level: 47,
  cost: 40,
  canCast: (ctx) => (ctx.combo() ? undefined : ctx.pressed ? "You have no combo points" : "~no points"),
  icon: { art16: true, glyph: [], colors: ["#55a036", "#a7e07b"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:spider_eye", "minecraft:fermented_spider_eye", "minecraft:glass_bottle"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "a second" }, { icon: "time", value: "6 sec", caption: "at 5 points" }, { icon: "reach", value: "4 blocks", caption: "reach" }],
  tools: {
    dagger: {
      text: "The mob you look at, up to 4 blocks away, takes 2 hearts a second for 1 second, plus 1 second for each combo point: 6 seconds and 12 hearts with 5 points. Unlike Poison, it can kill.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(4), 0.5), tick = ctx.ticking(), l = ctx.landLater(), green = [0.5, 1, 0.25];
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const n = ctx.spendCombo(), times = 1 + n;
        ctx.slash("poison", "thrust", 3);
        ctx.sound("game.player.attack.strong", e.location, { volume: 0.7, pitch: 1.6 }); ctx.sound("random.potion.brewed", e.location, { volume: 1, pitch: 1.3 });
        ctx.apply(e, {}, ctx.flatDir, "poison");
        ctx.burst(v.up(e.location, 1), "poison", { count: 14, speed: 3, size: 0.15, color: green });
        for (let k = 1; k <= times; k++) ctx.later(k * 20 - 8, () => {
          if (!e.isValid) return;
          const c = v.up(e.location, ctx.headOf(e) + 0.7), side = v.rotY(v.flat(ctx.player.getViewDirection()), 90);
          tick.hurt(e, 4, "magic", "poison");
          for (const [x, y] of [[-0.18, 0.12], [0.18, 0.12], [0, 0.3], [-0.24, 0.24], [0.24, 0.24], [0, -0.05], [-0.1, -0.2], [0.1, -0.2]]) ctx.glow(v.add(v.up(c, y), v.scale(side, x)), "poison", { size: 0.17, life: 0.6, color: green });   // a small skull
          ctx.rise(e.location, "poison", { count: 6, radius: 0.4, size: 0.15, life: 0.7, color: green }); ctx.sound("mob.slime.small", e.location, { volume: 0.7, pitch: 0.7 });
        });
        ctx.jobXp(n);
        if (n) ctx.notify(`§aPerfect Poison x${n}`, 30);
        l.land(ctx.hitEntity(e)); return l.promise;
      },
    },
  },
};
