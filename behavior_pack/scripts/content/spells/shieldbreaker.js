// Runebound Vanguard: one heavy hit that takes the fight out of a mob.
export default {
  id: "shieldbreaker",
  type: "spell",
  kind: "active",
  cls: "vanguard",
  only: "mace",
  shapes: ["strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  name: "Shieldbreaker",
  description: "One heavy blow straight through a mob's guard. After it, the mob hardly hurts you.",
  level: 18,
  cost: 25,
  icon: { art16: true, glyph: [], colors: ["#3a76d0", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:iron_nugget", "minecraft:flint"],
  stats: [{ icon: "damage", value: "4 hearts", caption: "damage" }, { icon: "time", value: "5 sec", caption: "weakened" }, { icon: "reach", value: "4 blocks", caption: "reach" }],
  tools: {
    mace: {
      text: "The mob in front of you, up to 4 blocks away, takes 4 hearts and gets Weakness II for 5 seconds.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(4), 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const at = v.up(e.location, 1), f = ctx.flatDir, side = v.rotY(f, 90);
        ctx.slash("steel", "chop", 4.5);
        ctx.later(2, () => { for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; ctx.glow(v.add(at, v.add(v.scale(side, Math.cos(a) * 0.7), { x: 0, y: Math.sin(a) * 0.7, z: 0 })), "steel", { size: 0.18, life: 0.3, shape: "chip" }); } ctx.shard(at, "steel", { count: 16, speed: 5, size: 0.12 }); });   // a shield that bursts
        ctx.sound("random.glass", at, { volume: 0.6, pitch: 0.5 });
        ctx.sound("mob.irongolem.hit", at, { volume: 1, pitch: 0.7 });
        ctx.shake(0.18, 0.2);
        ctx.apply(e, { damage: 8, knock: 0.4, effects: [["weakness", 100, 1]] }, f, "steel");
        return ctx.hitEntity(e);
      },
    },
  },
};
