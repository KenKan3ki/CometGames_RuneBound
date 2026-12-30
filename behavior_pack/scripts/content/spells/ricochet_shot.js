// Runebound Ranger: an arrow that jumps from mob to mob.
export default {
  id: "ricochet_shot",
  type: "spell",
  kind: "active",
  cls: "ranger",
  only: "bow",
  shapes: ["shot"], does: ["damage", "hits"], noRunes: ["ricochet", "pierce"],   // which runes work on it (engine/runes.js)
  name: "Ricochet Shot",
  description: "Shoot an arrow that bounces off the first mob and on to the next ones.",
  level: 22,
  cost: 25,
  icon: { art16: true, glyph: [], colors: ["#94612f", "#ffd64f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:arrow", "minecraft:iron_nugget"],
  stats: [{ icon: "damage", value: "3 hearts", caption: "first mob" }, { icon: "damage", value: "3", caption: "more mobs" }],
  tools: {
    bow: {
      text: "The arrow deals about 3 hearts to the first mob. Then it jumps to 3 more mobs, each within 8 blocks of the last one, and loses 30% each time.",
      cast(ctx) {
        const { v } = ctx, l = ctx.landLater(), sure = ctx.sure().with({ chained: true });
        const jump = (from, seen, damage, left) => {
          const next = ctx.mobsNear(from, 8).filter((o) => !seen.has(o.id)).sort((a, b) => v.dist(a.location, from) - v.dist(b.location, from))[0];
          if (!next) return;
          seen.add(next.id);
          const a = v.up(from, 1.1), b = v.up(next.location, 1.1), n = Math.max(2, Math.round(v.dist(a, b) / 0.4));
          for (let k = 0; k <= n; k++) ctx.later(Math.floor(k / n * 3), () => ctx.glow(v.add(a, v.scale(v.sub(b, a), k / n)), "steel", { size: 0.15, life: 0.25 }));
          ctx.later(3, () => {
            if (!next.isValid) return;
            const at = { ...next.location };
            sure.apply(next, { damage, knock: 0.15, cause: "projectile" }, v.sub(b, a), "steel");
            ctx.burst(b, "gold", { count: 8, speed: 3, size: 0.13 });
            ctx.sound("random.bowhit", b, { volume: 0.9, pitch: 1.4 });
            if (left > 1) jump(at, seen, damage * 0.7, left - 1);
          });
        };
        ctx.sound("random.bow", ctx.center, { volume: 1, pitch: 1.2 });
        ctx.shootArrow({ dir: ctx.dir, speed: 3, full: 6, onMob(e) { l.land(ctx.hitEntity(e)); ctx.sound("random.anvil_land", e.location, { volume: 0.2, pitch: 1.8 }); jump({ ...e.location }, new Set([e.id]), 4.2, 3); }, onBlock() { l.done(); } });
        ctx.later(60, () => l.done());
        return l.promise;
      },
    },
  },
};
