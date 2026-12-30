// Runebound Barbarian: an overhead chop that splits what stands in a row.
export default {
  id: "hew",
  type: "spell",
  kind: "active",
  cls: "barbarian",
  only: "axe",
  shapes: ["area"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  name: "Hew",
  description: "Bring your axe down from over your head. The first mob takes most of it, and the ones right behind it are hit too.",
  level: 7,
  cost: 15,
  icon: { art16: true, glyph: [], colors: ["#8b9199", "#94612f"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:iron_nugget", "minecraft:flint"],
  stats: [{ icon: "damage", value: "3.5 hearts", caption: "first mob" }, { icon: "damage", value: "1.5 hearts", caption: "behind it" }, { icon: "reach", value: "4 blocks", caption: "reach" }],
  tools: {
    axe: {
      text: "The mob in front of you, up to 4 blocks away, takes 3.5 hearts. Mobs up to 3 blocks behind it take 1.5 hearts.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location, e = ctx.foe(ctx.reach(4), 0.5);
        ctx.slash("steel", "chop", 5.5);
        ctx.sound("game.player.attack.strong", me, { volume: 1, pitch: 0.55 });
        if (!e) return undefined;
        const at = { ...e.location }, dir = v.dist(at, me) > 0.4 ? v.flat(v.sub(at, me)) : ctx.flatDir;
        const behind = ctx.mobsNear(at, 3.4).filter((o) => { if (o.id === e.id) return false; const d = v.sub(o.location, at), n = Math.hypot(d.x, d.z); return n > 0.2 && (d.x * dir.x + d.z * dir.z) / n > 0.6; });
        ctx.later(3, () => {   // the crack runs on through the ground
          for (let k = 0; k <= 6; k++) ctx.debris(v.up(v.add(at, v.scale(dir, k * 0.5)), 0.1), "earth", { count: 4, speed: 2.5 + k * 0.2, size: 0.08 });
          ctx.sound("dig.stone", at, { volume: 1, pitch: 0.6 }); ctx.shake(0.12, 0.15);
        });
        ctx.apply(e, { damage: 7, knock: 0.2 }, dir, "steel");
        for (const o of behind) ctx.apply(o, { damage: 3, knock: 0.2 }, dir, "steel");
        return ctx.hitEntity(e);
      },
    },
  },
};
