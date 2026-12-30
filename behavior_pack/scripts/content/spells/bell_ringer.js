// Runebound Vanguard: a hit that rings a mob's head.
export default {
  id: "bell_ringer",
  type: "spell",
  kind: "strike",
  cls: "vanguard",
  only: "mace",
  shapes: ["strike"], does: ["hits"],   // which runes work on it (engine/runes.js)
  name: "Bell Ringer",
  description: "You hit a mob so hard that its head rings like a bell.",
  level: 9,
  charge: 5,
  icon: { art16: true, glyph: [], colors: ["#f0c040", "#8a5a10"] },   // art_scripts/scroll_redesign/pictures
  recipe: ["minecraft:paper", "minecraft:gold_ingot", "minecraft:stick"],
  stats: [{ icon: "time", value: "1.5 sec", caption: "stunned" }],
  tools: {
    mace: {
      text: "The mob you hit is stunned for 1.5 seconds: it can't move, hit or shoot.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(3), 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const at = v.up(e.location, 1.4);
        ctx.apply(e, { knock: 0.1 }, ctx.flatDir, "steel");
        ctx.stun(e, 30);
        for (let k = 0; k < 3; k++) ctx.later(k * 4, () => ctx.wave(at, "gold", { radius: 0.3, count: 16, speed: 3, size: 0.14, life: 0.4 }));
        ctx.sound("block.bell.hit", at, { volume: 1, pitch: 0.9 });
        ctx.shake(0.08, 0.12);
        return ctx.hitEntity(e);
      },
    },
  },
};
