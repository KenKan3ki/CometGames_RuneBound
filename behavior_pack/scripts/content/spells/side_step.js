// Runebound Fighter: out of the way, then hit harder.
export default {
  id: "side_step",
  type: "spell",
  kind: "hybrid",
  cls: "fighter",
  only: "sword",
  shapes: ["move"], does: ["reach"],   // which runes work on it (engine/runes.js)
  subText: ["takes you half as far", "makes your next hit add half as much"],
  name: "Side Step",
  description: "A quick step the way you're moving, or to the right if you stand still. Your next hit after it is stronger.",
  level: 7,
  cost: 1,
  charge: 3,
  noSplit: true,
  icon: { art16: true, glyph: [], colors: ["#3a76d0", "#a4d2f8"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:feather"],
  stats: [{ icon: "reach", value: "3 blocks", caption: "reach" }, { icon: "damage", value: "1 heart", caption: "next hit" }, { icon: "time", value: "5 sec", caption: "to use it" }],
  tools: {
    sword: {
      text: "You step about 3 blocks. Your next hit within 5 seconds deals about 1 more heart.",
      cast(ctx) {
        const { v } = ctx, me = { ...ctx.player.location }, dir = ctx.moving(v.rotY(ctx.flatDir, 90));
        ctx.push(ctx.player, v.scale(dir, 1.5 * (ctx.mod.rangeMult ?? 1)), 0.1);
        ctx.sound("item.spear.attack_miss", me, { volume: 0.5, pitch: 1.8 });
        for (let k = 0; k < 5; k++) ctx.later(k + 1, () => { const at = ctx.player.location; for (const h of [0.4, 0.9, 1.4]) ctx.glow(v.up(at, h), "steel", { size: 0.15, life: 0.3 }); });   // an after-image
        ctx.onNextHit(100, (mob, c) => {
          c.apply(mob, { damage: 1.6 }, c.flatDir, "steel");
          c.burst(v.up(mob.location, 1.1), "gold", { count: 10, speed: 3, size: 0.14, life: 0.4 });
          c.sound("game.player.attack.strong", mob.location, { volume: 0.8, pitch: 1.3 });
        });
        return { point: v.up(me, 1) };
      },
    },
  },
};
