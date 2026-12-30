// Runebound Necromancer: thank you for your service.
export default {
  id: "consume_the_dead",
  type: "spell",
  kind: "active",
  cls: "necromancer",
  only: "scythe",
  shapes: ["aid"], does: ["heal"], noRunes: ["steady", "twin", "blood_price", "quicken"],   // which runes work on it (engine/runes.js)
  subText: "gives half as much for each",
  element: "shadow",
  name: "Consume the Dead",
  description: "Take back everything you gave your risen. They crumble, and their strength flows into you.",
  level: 38,
  cost: 0,
  canCast: (ctx) => (ctx.risen().length ? undefined : ctx.pressed ? "You have no risen" : "~no risen"),
  icon: { art16: true, glyph: [], colors: ["#2aaab4", "#d8d0b0"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:bone", "minecraft:rotten_flesh"],
  stats: [{ icon: "heal", value: "3 hearts", caption: "each risen" }, { icon: "mana", value: "2 souls", caption: "each risen" }],
  tools: {
    scythe: {
      text: "All your risen crumble. For each one, you heal 3 hearts and get 2 souls.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player, teal = [0.5, 0.94, 0.93], dead = ctx.risen().map((m) => ({ m, at: { ...m.entity.location } }));
        if (!dead.length) return undefined;
        dead.forEach(({ m, at }, k) => {
          ctx.crumble(m);
          ctx.smoke(v.up(at, 0.8), "shadow", { count: 14, speed: 1.4, size: 0.3, radius: 0.5, color: [0.2, 0.14, 0.26] });
          ctx.debris(v.up(at, 0.6), "earth", { count: 10, speed: 3, size: 0.08, color: [0.93, 0.9, 0.78] });
          for (let t = 0; t <= 8; t++) ctx.later(k * 2 + t, () => { const a = v.up(at, 1), d = v.sub(v.up(me.location, 1), a); ctx.glow(v.add(v.add(a, v.scale(d, t / 8)), { x: 0, y: Math.sin(t / 8 * Math.PI) * 0.8, z: 0 }), "void", { size: 0.36, life: 0.35, color: teal }); });
          ctx.later(k * 2 + 8, () => { ctx.heal(me, 6); ctx.gain(2); ctx.sound("particle.soul_escape", me.location, { volume: 0.9, pitch: 0.9 + k * 0.1 }); });
        });
        ctx.later(dead.length * 2 + 8, () => ctx.rise(me.location, "void", { count: 24, radius: 0.7, size: 0.17, life: 1.1, color: teal }));
        ctx.sound("mob.wither.spawn", me.location, { volume: 0.2, pitch: 1.6 });
        ctx.notify(`§b${dead.length} risen: §7${dead.length * 3} hearts, ${dead.length * 2} souls`, 40);
        return { point: v.up(me.location, 1) };
      },
    },
  },
};
