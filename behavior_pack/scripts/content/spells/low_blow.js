// Runebound Rogue: a finisher that stuns instead of hurting.
export default {
  id: "low_blow",
  type: "spell",
  kind: "active",
  cls: "rogue",
  only: "dagger",
  shapes: ["strike"], does: ["hits", "reach", "finisher"],   // which runes work on it (engine/runes.js)
  subText: ["stuns for half as long", "uses up only half your combo points"],
  name: "Low Blow",
  description: "A finisher that isn't fair at all: spend all your combo points to stun the mob in front of you. Then get behind it.",
  level: 10,
  cost: 20,
  icon: { art16: true, glyph: [], colors: ["#94612f", "#ffd64f"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:leather", "minecraft:flint"],
  stats: [{ icon: "time", value: "1 sec", caption: "stunned" }, { icon: "time", value: "3.5 sec", caption: "5 points" }, { icon: "reach", value: "3 blocks", caption: "reach" }],
  tools: {
    dagger: {
      text: "The mob in front of you, up to 3 blocks away, is stunned for 1 second, plus half a second for each combo point (3.5 seconds with 5 points). It can't move, hit or shoot.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(3), 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const n = ctx.spendCombo(), at = v.up(e.location, 0.7);
        ctx.apply(e, { up: 0.15 }, ctx.flatDir, "steel");
        ctx.stun(e, 20 + 10 * n);
        ctx.wave(at, "gold", { radius: 0.2, count: 14 + n * 4, speed: 3, size: 0.14, life: 0.35 });
        ctx.smoke(v.up(e.location, 0.1), "earth", { count: 6, speed: 1.2, size: 0.18, color: [0.6, 0.55, 0.5] });
        ctx.sound("game.player.attack.strong", at, { volume: 1, pitch: 0.8 });
        ctx.sound("note.bd", at, { volume: 1, pitch: 0.7 + n * 0.1 });
        if (n) ctx.notify(`§6Low Blow x${n}`, 30);
        ctx.jobXp(n);   // the Rogue's class job: finishers
        return ctx.hitEntity(e);
      },
    },
  },
};
