// Runebound Fighter: the third hit stops a mob where it stands.
export default {
  id: "hamstring",
  type: "spell",
  cls: "fighter",
  only: "sword",
  shapes: ["strike"], does: ["damage", "hits", "lasts"],   // which runes work on it (engine/runes.js)
  name: "Hamstring",
  description: "Stay on one mob, and your third hit cuts its legs from under it. Made for Hit a mob.",
  level: 22,
  cost: 1,
  canCast: (ctx) => { const e = ctx.foe(4, 0.5); return e && ctx.hitsOn(e) >= 3 ? undefined : ctx.pressed ? "Hit the same mob 3 times first" : "~waits for the third hit"; },
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#94612f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:string"],
  stats: [{ icon: "time", value: "1.5 sec", caption: "held" }, { icon: "damage", value: "0.5 heart", caption: "damage" }, { icon: "damage", value: "3 times", caption: "hit it first" }],
  tools: {
    sword: {
      text: "Works on a mob that you hit 3 times in a row, each within 3 seconds of the last. It takes half a heart more and can't move for 1.5 seconds. It can still hit what stands next to it.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(4, 0.5);
        if (!e) return undefined;
        ctx.forgetHits();
        ctx.slash("steel", "sweep", 3);
        ctx.sure().apply(e, { damage: 0.8, effects: [["slowness", 30, 6]] }, ctx.flatDir, "steel");
        const low = v.up(e.location, 0.35);
        ctx.burst(low, "fire", { count: 14, speed: 3, size: 0.12, color: [0.8, 0.06, 0.06] });
        for (let t = 0; t < ctx.lasts(30); t += 5) ctx.later(t + 1, () => { if (e.isValid) ctx.wave(v.up(e.location, 0.15), "steel", { radius: 0.5, count: 12, speed: 0.05, size: 0.14, life: 0.3 }); });
        ctx.sound("mob.sheep.shear", e.location, { volume: 1, pitch: 0.7 });
        ctx.sound("game.player.attack.strong", e.location, { volume: 0.8, pitch: 0.9 });
        ctx.notify("§cHamstring!", 25);
        return ctx.hitEntity(e);
      },
    },
  },
};
