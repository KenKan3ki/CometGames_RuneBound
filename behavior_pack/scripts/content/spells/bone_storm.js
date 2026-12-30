// Runebound Necromancer: bones everywhere, and all of them sharp.
export default {
  id: "bone_storm",
  type: "spell",
  kind: "active",
  cls: "necromancer",
  only: "scythe",
  shapes: ["area"], does: ["damage", "hits", "radius", "lasts"], noRunes: ["linger"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Bone Storm",
  description: "Every bone in the ground flies up and whirls around you. You can walk while it blows. Using it again keeps it going.",
  level: 22,
  cost: 4,
  canCast: (ctx) => (ctx.pressed || !ctx.running("bone_storm") ? undefined : "~still blowing"),
  icon: { art16: true, glyph: [], colors: ["#d8d0b0", "#7c7f8a"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:bone", "minecraft:bone"],
  stats: [{ icon: "damage", value: "1 heart", caption: "each hit" }, { icon: "damage", value: "twice", caption: "a second" }, { icon: "time", value: "5 sec", caption: "lasts" }, { icon: "area", value: "3.5 blocks", caption: "area" }],
  tools: {
    scythe: {
      text: "For 5 seconds, mobs within 3.5 blocks of you take 1 heart twice a second.",
      cast(ctx) {
        const { v } = ctx, r = ctx.area(3.5), hit = ctx.ticking(), white = [0.93, 0.9, 0.78], first = ctx.mobsNear(ctx.here, r)[0];
        ctx.during("bone_storm", ctx.lasts(100), 10, (k) => {
          for (let t = 0; t < 10; t += 2) ctx.later(t, () => { const me = ctx.player.location; for (let j = 0; j < 7; j++) { const a = (k * 10 + t) * 0.32 + j * 0.9, d = r * (0.45 + (j % 3) * 0.24), at = v.add(me, { x: Math.cos(a) * d, y: 0.3 + (j % 4) * 0.55, z: Math.sin(a) * d }); ctx.streak(at, v.add(at, { x: -Math.sin(a) * 0.5, y: 0.1, z: Math.cos(a) * 0.5 }), "steel", { step: 0.17, size: 0.14, color: white }); } });
          const me = ctx.player.location;
          ctx.swirl(v.up(me, 0.2), "shadow", { radius: r * 0.8, count: 14, speed: 4, size: 0.18, life: 0.5 });
          ctx.sound("mob.skeleton.step", me, { volume: 0.9, pitch: 0.7 + (k % 3) * 0.2 });
          for (const e of ctx.mobsNear(me, r)) { hit.apply(e, { damage: 2, knock: 0.08 }, v.sub(e.location, me), "shadow"); ctx.debris(v.up(e.location, 1), "earth", { count: 4, speed: 3, size: 0.07, color: white }); }
        });
        ctx.sound("mob.skeleton.death", ctx.here, { volume: 1, pitch: 0.6 });
        return ctx.hitEntity(first) ?? { point: v.up(ctx.player.location, 1) };
      },
    },
  },
};
