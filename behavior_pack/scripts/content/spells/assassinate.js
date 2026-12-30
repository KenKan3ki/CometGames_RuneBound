// Runebound Rogue: one knife, one chance.
export default {
  id: "assassinate",
  type: "spell",
  kind: "active",
  cls: "rogue",
  only: "dagger",
  shapes: ["strike"], does: ["damage", "hits", "reach", "finisher"], noRunes: ["twin"],   // which runes work on it (engine/runes.js)
  subText: ["does half the damage", "uses up only half your combo points"],
  name: "Assassinate",
  description: "A finisher for a mob that doesn't know you're there. Spend all your combo points on one stab.",
  level: 41,
  cost: 40,
  canCast: (ctx) => { const e = ctx.foe(4, 0.5); return !e || ctx.unseenBy(e) ? undefined : ctx.pressed ? "It sees you: get behind it" : "~it sees you"; },
  icon: { art16: true, glyph: [], colors: ["#2b1d3f", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:obsidian"],
  stats: [{ icon: "damage", value: "13 hearts", caption: "at 5 points" }, { icon: "damage", value: "2 hearts", caption: "a point" }, { icon: "reach", value: "4 blocks", caption: "reach" }],
  tools: {
    dagger: {
      text: "Only on a mob up to 4 blocks away that doesn't see you: from behind, out of Vanish, or Marked for Death. It takes 3 hearts, plus 2 hearts for each combo point (13 hearts with 5 points).",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(4), 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const n = ctx.spendCombo(), at = v.up(e.location, 1.2), red = [0.75, 0.03, 0.05];
        ctx.smoke(v.up(e.location, 1), "shadow", { count: 14, speed: 0.8, size: 0.34, radius: 0.7, color: [0.14, 0.1, 0.2] });
        ctx.streak(v.add(at, { x: 0, y: 1.6, z: 0 }), at, "steel", { step: 0.12, size: 0.26, life: 0.35 });
        ctx.later(2, () => ctx.burst(at, "fire", { count: 10 + n * 4, speed: 4, size: 0.14, gravity: -8, color: red }));
        ctx.sound("item.trident.hit", at, { volume: 1, pitch: 0.7 }); ctx.sound("mob.warden.heartbeat", at, { volume: 0.8, pitch: 0.6 });
        ctx.apply(e, { damage: 6 + 4 * n }, ctx.flatDir, "steel");
        if (n) ctx.notify(`§4Assassinate x${n}`, 30);
        ctx.jobXp(n + 1);
        if (n >= 4) ctx.shake(0.15, 0.2);
        return ctx.hitEntity(e);
      },
    },
  },
};
