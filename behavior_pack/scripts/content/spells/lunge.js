// Runebound Fighter, basic skill: the one every new Fighter gets on the first-start screen. Easy to craft again.
// (Bedrock's applyImpulse doesn't move players, so the dash is a knockback on yourself, like SpellBook's Dash.)
export default {
  id: "lunge",
  type: "spell",
  kind: "active",
  cls: "fighter",
  only: "sword",
  shapes: ["move", "strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  name: "Lunge",
  description: "Dash forward and stab the first mob in your way. Best on Right-click.",
  cost: 1,
  noSplit: true,
  icon: { glyph: ["........", "......+#", ".....+#.", "#...+#..", ".#.+#...", "..##....", ".#.#....", "#...#..."], colors: ["#adb5bd", "#f8f9fa"] },
  recipe: ["minecraft:paper", "minecraft:flint"],
  stats: [{ icon: "damage", value: "3 hearts", caption: "damage" }, { icon: "reach", value: "4 blocks", caption: "reach" }],
  tools: {
    sword: {
      text: "Dashes about 4 blocks forward. The first mob you reach takes about 3 hearts.",
      cast(ctx) {
        const { v } = ctx, l = ctx.landLater(), dir = ctx.flatDir;
        ctx.push(ctx.player, v.scale(dir, 2.1 * (ctx.mod.rangeMult ?? 1)), 0.2);
        ctx.sound("item.trident.riptide_1", ctx.player.location, { volume: 0.5, pitch: 1.5 });
        let done = false;
        for (let i = 1; i <= 7; i++) ctx.later(i, () => {
          if (done) return;
          ctx.glow(v.up(ctx.player.location, 1), "steel", { size: 0.14, life: 0.25 });
          const e = ctx.mobsNear(v.add(ctx.player.location, v.scale(dir, 0.8)), 1.8)[0];
          if (e) {
            done = true;
            ctx.apply(e, { damage: 5, knock: 0.5 }, dir, "steel");
            ctx.slash("steel", "thrust", 2.5);
            ctx.burst(v.up(e.location, 1), "steel", { count: 10, speed: 3, size: 0.12 });
            l.land(ctx.hitEntity(e));
          }
          if (i === 7) l.done();
        });
        return l.promise;
      },
    },
  },
};
