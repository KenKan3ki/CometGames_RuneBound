// General rune. How a rune file works: engine/runes.js.
export default {
  id: "rebound",
  type: "rune",
  kind: "modifier",
  name: "Rebound",
  description: "Crouch within 3 seconds to go back to where you started.",
  details: ["If you're already crouching, let go and crouch again."],
  fits: ["move"],
  costShare: 0.5,
  spark: [0.5, 0.92, 0.82],
  icon: { glyph: ["..cc....", ".bcc....", "bccccccb", ".bcc..bc", "..cc...c", "......bc", "..bccccb", "..bbbbb."], colors: ["#0f6660", "#22a896", "#7fead2", "#e9fff9"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:compass"],
  onCast(ctx) {
    const { v } = ctx, start = { ...ctx.center }, p = ctx.player;
    let stood = false, done = false;
    ctx.notify("§bCrouch to go back", 50);
    for (let t = 3; t <= 60; t++) ctx.later(t, () => {
      if (done) return;
      if (t % 10 === 0) ctx.wave(v.up(start, 0.1), "void", { radius: 0.5, count: 12, speed: 0.3, size: 0.12, life: 0.5 });
      if (!p.isSneaking) { stood = true; return; }
      if (!stood) return;
      done = true;
      ctx.burst(v.up(p.location, 1), "void", { count: 16, speed: 2, size: 0.16 });
      ctx.teleport(start);
      ctx.burst(v.up(start, 1), "void", { count: 16, speed: 2, size: 0.16 });
      ctx.sound("mob.endermen.portal", start, { volume: 0.6, pitch: 1.7 });
    });
  },
};
