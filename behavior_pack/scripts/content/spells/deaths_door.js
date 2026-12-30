// Runebound Necromancer: one of them goes back, so you don't.
export default {
  id: "deaths_door",
  type: "spell",
  cls: "necromancer",
  only: "scythe",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["heal"], noRunes: ["steady"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Death's Door",
  description: "You're at the door, but one of your risen goes through it in your place. Made for armor, on Low health.",
  level: 24,
  cost: 4,
  canCast: (ctx) => (ctx.inTrouble ? undefined : "~you're fine"),
  icon: { art16: true, glyph: [], colors: ["#2b1d3f", "#2aaab4"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:rotten_flesh", "minecraft:redstone"],
  stats: [{ icon: "heal", value: "4 hearts", caption: "with one" }, { icon: "heal", value: "2 hearts", caption: "without" }],
  tools: {
    scythe: {
      text: "Your nearest risen crumbles and heals you 4 hearts. With no risen, you heal 2 hearts. Set off by a hit or a kill, it waits until you're under half health.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location, teal = [0.5, 0.94, 0.93];
        const m = ctx.risen().sort((a, b) => v.dist(a.entity.location, me) - v.dist(b.entity.location, me))[0], from = m && { ...m.entity.location };
        const back = v.scale(ctx.flatDir, -1.1), door = v.add(me, back), side = v.rotY(ctx.flatDir, 90);
        for (let t = 0; t < 16; t += 4) ctx.later(t, () => { for (let h = 0; h <= 5; h++) for (const s of [-0.6, 0.6]) ctx.glow(v.add(v.add(door, v.scale(side, s)), { x: 0, y: h * 0.42, z: 0 }), "void", { size: 0.2, life: 0.35 }); for (let s = -2; s <= 2; s++) ctx.glow(v.add(v.add(door, v.scale(side, s * 0.3)), { x: 0, y: 2.2, z: 0 }), "void", { size: 0.2, life: 0.35 }); ctx.glow(v.up(door, 1), "void", { size: 0.6, life: 0.35, color: teal }); });   // a door, and the light behind it
        if (m) {
          ctx.crumble(m);
          ctx.streak(v.up(from, 0.9), v.up(me, 1), "void", { step: 0.25, size: 0.2, color: teal });
          ctx.smoke(v.up(from, 0.8), "shadow", { count: 16, speed: 1.5, size: 0.3, radius: 0.5, color: [0.2, 0.14, 0.26] });
        }
        ctx.heal(ctx.player, m ? 8 : 4);
        ctx.rise(me, "void", { count: 20, radius: 0.6, size: 0.15, life: 1, color: teal });
        ctx.sound("random.door_open", me, { volume: 1, pitch: 0.5 });
        ctx.sound("mob.zombie.unfect", me, { volume: 0.5, pitch: 1.2 });
        return { point: v.up(me, 1) };
      },
    },
  },
};
