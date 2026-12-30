// Runebound Rogue: a finisher that makes you faster.
export default {
  id: "quickening",
  type: "spell",
  kind: "active",
  cls: "rogue",
  only: "dagger",
  shapes: ["aid"], does: ["lasts", "finisher"],   // which runes work on it (engine/runes.js)
  subText: ["lasts half as long", "uses up only half your combo points"],
  name: "Quickening",
  description: "A finisher for yourself: spend all your combo points to run and strike faster. The more points, the longer it lasts.",
  level: 16,
  cost: 20,
  canCast: (ctx) => (ctx.combo() >= (ctx.pressed ? 1 : 5) ? undefined : ctx.pressed ? "No combo points" : "~waits for 5 points"),
  icon: { art16: true, glyph: [], colors: ["#3a76d0", "#ffd64f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:sugar", "minecraft:sugar"],
  stats: [{ icon: "time", value: "3 sec", caption: "each point" }, { icon: "time", value: "15 sec", caption: "5 points" }],
  tools: {
    dagger: {
      text: "Speed I and Haste II for 3 seconds for each combo point, 15 seconds with 5 points.",
      cast(ctx) {
        const { v } = ctx, n = ctx.spendCombo();
        if (!n) return undefined;
        for (const r of ctx.mod.runes ?? []) r.onHit?.(ctx, ctx.player, 0, ctx.dir);   // Keepsake
        ctx.effect(ctx.player, "speed", 60 * n, 0);
        ctx.effect(ctx.player, "haste", 60 * n, 1);
        for (let k = 0; k < n; k++) ctx.later(k * 2, () => { ctx.wave(v.up(ctx.player.location, 0.3 + k * 0.35), "wind", { radius: 0.8, count: 14, speed: 0.4, size: 0.14, life: 0.45 }); ctx.sound("note.hat", ctx.player.location, { volume: 0.8, pitch: 1 + k * 0.2 }); });
        for (let t = 4; t < ctx.lasts(60 * n); t += 6) ctx.later(t, () => ctx.glow(v.up(ctx.player.location, 0.25), "wind", { size: 0.14, life: 0.4 }));
        ctx.notify(`§bQuickening x${n}: §7${ctx.lasts(60 * n) / 20} seconds`, 40);
        ctx.jobXp(n);   // the Rogue's class job: finishers
        return { point: v.up(ctx.player.location, 1) };
      },
    },
  },
};
