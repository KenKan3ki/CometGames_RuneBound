// Runebound Rogue: you land on your feet, and nobody sees it.
export default {
  id: "cat_landing",
  type: "spell",
  cls: "rogue",
  only: "dagger",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["heal", "lasts"], noRunes: ["overflow"],   // which runes work on it (engine/runes.js)
  name: "Cat Landing",
  description: "Land on your feet: the fall is healed back, and nobody sees you for a moment. Your next dagger hit comes from the shadows. Made for armor, on Land.",
  level: 11,
  cost: 5,
  icon: { art16: true, glyph: [], colors: ["#2b1d16", "#ffd64f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:feather", "minecraft:string", "minecraft:string"],
  stats: [{ icon: "heal", value: "all", caption: "of the fall" }, { icon: "time", value: "2 sec", caption: "invisible" }, { icon: "damage", value: "3 hearts", caption: "next hit" }, { icon: "time", value: "10 sec", caption: "it waits" }],
  tools: {
    dagger: {
      text: "Heals back what the fall cost you and makes you invisible for 2 seconds. A dagger hit in that time deals 3 more hearts. On a weapon, your next fall within 10 seconds is healed back.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location;
        ctx.softLanding();
        ctx.effect(ctx.player, "invisibility", 40, 0);
        ctx.state().vanishUntil = Math.max(ctx.state().vanishUntil ?? 0, ctx.now + ctx.lasts(40));
        ctx.smoke(v.up(me, 0.1), "shadow", { count: 10, speed: 1.2, size: 0.22, radius: 0.7, color: [0.3, 0.28, 0.34] });
        for (const [x, z] of [[-0.3, -0.35], [0.3, -0.35], [-0.3, 0.35], [0.3, 0.35]]) ctx.glow(v.add(me, { x, y: 0.1, z }), "steel", { size: 0.16, life: 0.9 });   // four paws
        ctx.sound("mob.cat.purreow", me, { volume: 0.6, pitch: 1.2 });
        return { point: v.up(me, 1) };
      },
    },
  },
};
