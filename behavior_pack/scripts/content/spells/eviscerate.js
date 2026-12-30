// Runebound Rogue: the finisher. Spends every combo point.
export default {
  id: "eviscerate",
  type: "spell",
  kind: "active",
  cls: "rogue",
  only: "dagger",
  shapes: ["strike"], does: ["damage", "hits", "reach", "finisher"], noRunes: ["twin"],   // which runes work on it (engine/runes.js)
  subText: ["does half the damage", "uses up only half your combo points"],
  name: "Eviscerate",
  description: "A finisher: spend all your combo points on one big hit. With 5 points, the mob also bleeds.",
  level: 6,
  cost: 25,
  icon: { art16: true, glyph: [], colors: ["#b8261f", "#c4cbd2"] },
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:redstone"],
  stats: [{ icon: "damage", value: "8.5 hearts", caption: "at 5 points" }, { icon: "time", value: "5 sec", caption: "bleeding" }, { icon: "reach", value: "4 blocks", caption: "reach" }],
  tools: {
    dagger: {
      text: "The mob in front of you (up to 4 blocks away) takes 1 heart, plus 1.5 hearts for each combo point (8.5 hearts with 5 points). With 5 points it also bleeds: half a heart every second for 5 seconds.",
      cast(ctx) {
        const { v } = ctx, target = ctx.foe(ctx.reach(4), 0.6);
        if (!target) { ctx.warn("§7No mob in reach"); return undefined; }
        const n = ctx.spendCombo();
        ctx.apply(target, { damage: 2 + 3 * n, knock: 0.3 }, ctx.flatDir, "steel");
        ctx.slash("steel", "thrust", 3);
        ctx.later(2, () => ctx.slash("steel", "sweep", 2.5));
        ctx.burst(v.up(target.location, 1), "fire", { count: 6 + n * 3, speed: 3, size: 0.12, color: [0.7, 0.05, 0.05] });
        ctx.sound("game.player.attack.strong", target.location, { volume: 1, pitch: 0.6 + n * 0.08 });
        if (n) ctx.notify(`§6Eviscerate x${n}`, 30);
        if (n >= 5) ctx.bleed(target, 5);
        ctx.jobXp(n);   // the Rogue's class job: finishers
        if (n >= 4) ctx.shake(0.1, 0.15);
        return ctx.hitEntity(target);
      },
    },
  },
};
