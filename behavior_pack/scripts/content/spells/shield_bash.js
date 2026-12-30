// Runebound Vanguard: a hard push that leaves a mob dazed.
export default {
  id: "shield_bash",
  type: "spell",
  kind: "active",
  cls: "vanguard",
  only: "mace",
  shapes: ["strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  name: "Shield Bash",
  description: "Ram your shield into the mob in front of you. It flies back and stands dazed for a moment.",
  level: 3,
  cost: 10,
  icon: { art16: true, glyph: [], colors: ["#3a76d0", "#ffd64f"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:oak_planks", "minecraft:iron_nugget"],
  stats: [{ icon: "damage", value: "1.5 hearts", caption: "damage" }, { icon: "time", value: "1 sec", caption: "stunned" }, { icon: "reach", value: "3 blocks", caption: "reach" }],
  tools: {
    mace: {
      text: "The mob in front of you, up to 3 blocks away, takes 1.5 hearts, is knocked far back and is stunned for 1 second.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(3), 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const f = ctx.flatDir, mid = v.add(v.up(ctx.player.location, 1), v.scale(f, 1.2)), side = v.rotY(f, 90);
        for (let y = -2; y <= 2; y++) for (let x = -1; x <= 1; x++) ctx.glow(v.add(mid, v.add(v.scale(side, x * 0.35), { x: 0, y: y * 0.3, z: 0 })), Math.abs(y) + Math.abs(x) < 2 ? "gold" : "steel", { size: 0.2, life: 0.25 });   // a shield of light
        ctx.sound("item.shield.block", mid, { volume: 1, pitch: 0.7 });
        ctx.sound("mob.irongolem.hit", mid, { volume: 0.6, pitch: 1.2 });
        ctx.shake(0.12, 0.15);
        ctx.apply(e, { damage: 3, knock: 1.5, up: 0.25 }, f, "steel");
        ctx.stun(e, 20);
        return ctx.hitEntity(e);
      },
    },
  },
};
