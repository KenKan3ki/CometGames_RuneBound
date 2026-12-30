// Runebound seal, always on while you wear or hold it. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "evergreen",
  type: "seal",
  goesOn: "armor",
  name: "Evergreen",
  description: "Put it on a piece of armor. Out of a fight, you heal half a heart every 5 seconds.",
  icon: { glyph: ["...##...", "..####..", "...##...", "..####..", ".######.", "..####..", "########", "...++..."], colors: ["#60902c", "#f0ffd2"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:moss_block"],
  details: ["You're out of a fight 10 seconds after the last hit you dealt or took.", "On two pieces it still counts once."],
  onTick(ctx) {
    const s = ctx.state();
    if (ctx.now - Math.max(ctx.lastFight(ctx.player), ctx.lastHurt) < 200) { s.evergreen = 0; return; }
    s.evergreen = (s.evergreen ?? 0) + 1;
    if (s.evergreen < 5) return;
    s.evergreen = 0;
    const { have, max } = ctx.healthOf();
    if (have >= max) return;
    ctx.mend(1);
    ctx.rise(ctx.player.location, "nature", { count: 5, radius: 0.5, size: 0.1, life: 0.8 });
  },
};
