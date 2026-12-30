// Runebound Necromancer: bones that circle you and take a hit.
export default {
  id: "bone_shield",
  type: "spell",
  cls: "necromancer",
  only: "scythe",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Bone Shield",
  description: "Bones rise and circle around you, and they take some damage in your place. Made for armor, on Get hurt.",
  level: 5,
  cost: 2,
  icon: { art16: true, glyph: [], colors: ["#d8d0b0", "#fffdf4"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:bone_meal", "minecraft:bone_meal"],
  stats: [{ icon: "heal", value: "2 hearts", caption: "shield" }, { icon: "time", value: "10 sec", caption: "lasts" }],
  tools: {
    scythe: {
      text: "You get 2 extra hearts (Absorption I) for 10 seconds, and bones circle you for as long.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location, bone = [0.93, 0.9, 0.78];
        ctx.effect(ctx.player, "absorption", 200, 0);
        ctx.orbit(ctx.player, "earth", ctx.lasts(200), { n: 4, radius: 0.95, size: 0.2, color: bone, shape: "shard" });
        ctx.debris(v.up(me, 0.1), "earth", { count: 10, speed: 4, size: 0.08, color: bone });
        ctx.sound("mob.skeleton.step", me, { volume: 1, pitch: 0.8 });
        ctx.sound("mob.skeleton.hurt", me, { volume: 0.5, pitch: 0.7 });
        return { point: v.up(me, 1) };
      },
    },
  },
};
