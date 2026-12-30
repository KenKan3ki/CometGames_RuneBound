// Runebound Necromancer: ground where nothing lives.
export default {
  id: "withering_field",
  type: "spell",
  kind: "active",
  cls: "necromancer",
  only: "scythe",
  shapes: ["area"], does: ["hits", "radius", "lasts", "reach"], noRunes: ["linger"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Withering Field",
  description: "Kill the ground itself. Whatever walks on it withers and drags its feet.",
  level: 25,
  cost: 4,
  icon: { art16: true, glyph: [], colors: ["#2b1d16", "#7c7f8a"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:soul_sand", "minecraft:soul_sand"],
  stats: [{ icon: "time", value: "6 sec", caption: "lasts" }, { icon: "area", value: "4 blocks", caption: "area" }, { icon: "time", value: "2 sec", caption: "after it" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    scythe: {
      text: "Dead ground, up to 16 blocks away where you look, for 6 seconds. Mobs within 4 blocks of its middle get Wither I and Slowness II, and keep them for 2 seconds after they leave. Your own ground isn't harmed.",
      cast(ctx) {
        const { v } = ctx, far = ctx.reach(16), e = ctx.foe(far, 0.9), at = ctx.fromImpact ? { ...ctx.center } : ctx.groundAt(e ? { ...e.location } : ctx.ray(far).point), first = ctx.mobsNear(at, ctx.area(4))[0], black = [0.1, 0.08, 0.1];
        ctx.sound("mob.wither.shoot", at, { volume: 0.4, pitch: 0.5 });
        ctx.sound("dig.soul_sand", at, { volume: 1, pitch: 0.6 });
        ctx.zone(at, { radius: 4, seconds: 6, every: 20, element: "shadow",
          look: (c, p, r, k) => { for (let j = 0; j < 12; j++) { const a = j * 2.4 + k, d = r * Math.sqrt((j + 0.5) / 12), s = v.add(p, { x: Math.cos(a) * d, y: 0.1, z: Math.sin(a) * d }); ctx.glow(s, "shadow", { size: 0.4, life: 1.1, color: black }); if (j % 3 === k % 3) for (let h = 1; h <= 4; h++) ctx.glow(v.add(s, { x: h > 3 ? 0.12 : 0, y: h * 0.2, z: 0 }), "shadow", { size: 0.13, life: 0.9, color: [0.28, 0.24, 0.24] }); } ctx.smoke(v.up(p, 0.2), "shadow", { count: 10, speed: 0.3, size: 0.3, radius: r * 0.7, life: 1.2, color: black }); },   // dead stems out of black ground
          hits: { effects: [["wither", 40, 0], ["slowness", 40, 1]] } });
        return ctx.hitEntity(first) ?? { point: v.up(at, 0.5) };
      },
    },
  },
};
