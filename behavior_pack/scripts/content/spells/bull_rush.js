// Runebound Barbarian: run, catch the first mob and take it with you, into a wall if there is one.
export default {
  id: "bull_rush",
  type: "spell",
  kind: "active",
  cls: "barbarian",
  only: "axe",
  shapes: ["move", "strike"], does: ["damage", "hits", "reach"], noRunes: ["twin", "frenzied"],   // which runes work on it (engine/runes.js)
  name: "Bull Rush",
  description: "Charge forward and drag the first mob you run into along with you. Aim it at a wall for extra damage.",
  level: 10,
  cost: 20,
  twinDelay: 28,
  noSplit: true,
  icon: { art16: true, glyph: [], colors: ["#63352c", "#d8d0b0"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:leather", "minecraft:iron_nugget"],
  stats: [{ icon: "damage", value: "2.5 hearts", caption: "damage" }, { icon: "damage", value: "2 hearts", caption: "at a wall" }, { icon: "reach", value: "8 blocks", caption: "reach" }],
  tools: {
    axe: {
      text: "You charge about 8 blocks. The first mob in your way takes 2.5 hearts and is dragged along. If you run it into a wall, it takes 2 more hearts.",
      cast(ctx) {
        const { v } = ctx, l = ctx.landLater(), dir = ctx.flatDir, far = ctx.mod.rangeMult ?? 1;
        let caught, crashed = false;
        ctx.sound("mob.ravager.roar", ctx.player.location, { volume: 0.5, pitch: 1.4 });
        for (let i = 0; i <= 12; i++) ctx.later(i + 1, () => {
          if (crashed) return;
          const me = ctx.player.location;
          if (i % 4 === 0 && i < 12) ctx.push(ctx.player, v.scale(dir, 1.35 * far), 0.08);
          if (i % 2 === 0) { ctx.smoke(v.up(me, 0.1), "earth", { count: 3, speed: 0.8, size: 0.2, color: [0.6, 0.52, 0.43] }); ctx.sound("mob.horse.gallop", me, { volume: 0.5, pitch: 0.8 }); }
          if (!caught) {
            caught = ctx.mobsNear(v.add(me, v.scale(dir, 0.9)), 1.8)[0];
            if (caught) {
              ctx.apply(caught, { damage: 5 }, dir, "steel");
              ctx.burst(v.up(caught.location, 1), "steel", { count: 12, speed: 3.5, size: 0.14 });
              ctx.sound("mob.irongolem.hit", me, { volume: 0.7, pitch: 1.1 });
              l.land(ctx.hitEntity(caught));
            }
          }
          if (!caught?.isValid) return;
          const at = v.up(caught.location, 0.6);
          if (ctx.wall(1.3, at, dir)) {
            crashed = true;
            ctx.sure().hurt(caught, 4, "entityAttack", "steel");
            ctx.debris(at, "earth", { count: 16, speed: 4, size: 0.1 });
            ctx.sound("random.explode", at, { volume: 0.4, pitch: 1.6 }); ctx.shake(0.2, 0.25);
          } else if (i % 2 === 0) ctx.push(caught, v.scale(dir, 1.3 * far), 0.08);
        });
        ctx.later(15, () => l.done());
        return l.promise;
      },
    },
  },
};
