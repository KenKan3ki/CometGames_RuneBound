// Runebound Barbarian: a hit that breaks something.
export default {
  id: "bone_crack",
  type: "spell",
  cls: "barbarian",
  only: "axe",
  shapes: ["strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  name: "Bone Crack",
  description: "A hit so hard that you hear it crack. The mob is slow and weak after it. Best on Hit a mob.",
  level: 13,
  cost: 20,
  icon: { art16: true, glyph: [], colors: ["#d8d0b0", "#8e1a1a"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:iron_nugget"],
  stats: [{ icon: "damage", value: "1.5 hearts", caption: "damage" }, { icon: "time", value: "4 sec", caption: "slow, weak" }, { icon: "reach", value: "3 blocks", caption: "reach" }],
  tools: {
    axe: {
      text: "The mob you hit, or the one in front of you up to 3 blocks away, takes 1.5 hearts and gets Slowness II and Weakness for 4 seconds.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(3), 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const at = v.up(e.location, 1);
        ctx.apply(e, { damage: 3, knock: 0.15, effects: [["slowness", 80, 1], ["weakness", 80, 0]] }, ctx.flatDir, "steel");
        ctx.debris(at, "earth", { count: 12, speed: 3.5, size: 0.08, color: [0.93, 0.9, 0.78] });
        ctx.wave(at, "steel", { radius: 0.2, count: 12, speed: 2.5, size: 0.14, life: 0.3 });
        ctx.sound("mob.skeleton.hurt", at, { volume: 1, pitch: 0.6 });
        ctx.sound("random.anvil_land", at, { volume: 0.2, pitch: 0.8 });
        ctx.shake(0.08, 0.1);
        return ctx.hitEntity(e);
      },
    },
  },
};
