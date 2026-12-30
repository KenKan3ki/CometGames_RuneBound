// Runebound seal, always on while you wear or hold it. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "soft_landing",
  type: "seal",
  goesOn: "armor",
  name: "Soft Landing",
  description: "Put it on a piece of armor. Falls hurt half as much.",
  icon: { glyph: [".....###", "...####.", "..###.#.", ".###.##.", ".##.##..", ".#.###..", ".##.....", "#......."], colors: ["#949fbb", "#ffffff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:white_wool"],
  details: ["On two pieces it still counts once."],
  // The game only tells of a fall once it has hurt, too late if it killed. So for a fall that would kill you, but not at half its damage,
  // extra hearts hold it off for a moment. (4: the blocks you can still drop before the next look.)
  onFalling(ctx, blocks) {
    const s = ctx.state(), have = ctx.healthOf().have, hurts = blocks - 3 + 4;
    if (hurts < have || ["slow_falling", "levitation"].some((x) => ctx.player.getEffect(x))) return;
    if ((blocks - 3) / 2 >= have) {   // too far by now, even halved
      if (s.fallGuard) ctx.player.removeEffect("absorption");
      s.fallGuard = undefined;
      return;
    }
    s.fallGuard = { have, until: ctx.now + 20 };
    ctx.effect(ctx.player, "absorption", 20, Math.ceil((hurts - have + 1) / 4) - 1);
  },
  onHurt(ctx, damage, by, cause) {
    const s = ctx.state(), f = s.fallHurt, g = s.fallGuard;
    if (cause !== "fall" || !f || f.back || !(damage > 0)) return;   // a skill gave it all back already
    f.n = damage / 2;   // what's left for a skill that gives it back a moment later
    s.fallGuard = undefined;
    if (!g || g.until < ctx.now) return ctx.mend(damage / 2);
    ctx.player.removeEffect("absorption");
    const h = ctx.player.getComponent("minecraft:health");
    if (h.currentValue > 0) h.setCurrentValue(Math.max(1, g.have - damage / 2));
  },
};
