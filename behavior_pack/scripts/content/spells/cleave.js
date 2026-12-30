// Runebound Fighter: a wide slash in front of you.
export default {
  id: "cleave",
  type: "spell",
  kind: "active",
  cls: "fighter",
  only: "sword",
  shapes: ["strike", "area"], does: ["damage", "hits", "radius"],   // which runes work on it (engine/runes.js)
  name: "Cleave",
  description: "A wide slash that hits every mob in front of you and pushes them back. Best on Crouch + right-click.",
  level: 2,          // the class level that unlocks it (the scroll is given then; it can also be crafted)
  cost: 2,
  icon: { glyph: ["##......", "..##....", "....#...", ".....#..", ".....#..", "....#+..", "..##+...", "##++...."], colors: ["#868e96", "#f1f3f5"] },
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:flint"],
  stats: [{ icon: "damage", value: "3 hearts", caption: "damage" }, { icon: "area", value: "3.5 blocks", caption: "area" }],
  tools: {
    sword: {
      text: "Every mob within 3.5 blocks in front of you takes about 3 hearts and is pushed back hard.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, fwd = ctx.flatDir, r = 3.5 * (ctx.mod.areaMult ?? 1);
        ctx.slash("steel", "sweep", r);
        ctx.sound("game.player.attack.strong", me, { volume: 0.8, pitch: 0.8 });
        let first;
        for (const e of ctx.mobsNear(me, r)) {
          if (v.dot(v.norm(v.flat(v.sub(e.location, me))), fwd) < 0.3) continue;
          ctx.apply(e, { damage: 5, knock: 1, up: 0.15 }, fwd, "steel");
          first ??= e;
        }
        if (first) ctx.shake(0.1, 0.15);
        return ctx.hitEntity(first);
      },
    },
  },
};
