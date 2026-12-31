// Runebound Vanguard: pulls a mob to you.
export default {
  id: "hook_chain",
  type: "spell",
  kind: "active",
  cls: "vanguard",
  only: "mace",
  shapes: ["strike"], does: ["hits", "reach"], noRunes: ["force"],   // which runes work on it (engine/runes.js)
  subText: "taunts it for half as long",
  name: "Hook Chain",
  description: "Throw a chain at the mob you look at and pull it to your feet. It's taunted, so it stays on you.",
  level: 7,
  cost: 20,
  icon: { art16: true, glyph: [], colors: ["#7c7f8a", "#b8860b"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:tripwire_hook", "minecraft:iron_nugget"],
  stats: [{ icon: "reach", value: "12 blocks", caption: "reach" }, { icon: "time", value: "10 sec", caption: "taunted" }],
  tools: {
    mace: {
      text: "Reaches up to 12 blocks. The mob is dragged to you and taunted for 10 seconds.",
      cast(ctx) {
        const { v } = ctx, e = ctx.target(ctx.reach(12), 0.85);
        ctx.sound("item.trident.throw", ctx.player.location, { volume: 0.9, pitch: 0.8 });
        ctx.throwHook(e);
        ctx.later(4, () => {
          if (!e.isValid) return;
          ctx.sound("random.anvil_land", e.location, { volume: 0.4, pitch: 1.4 });
          ctx.burst(v.up(e.location, 1), "steel", { count: 10, speed: 3, size: 0.13 });
          ctx.reel(e);
        });
        ctx.apply(e, {}, ctx.flatDir, "steel");
        ctx.taunt(e, 200);
        return ctx.hitEntity(e);
      },
    },
  },
};
