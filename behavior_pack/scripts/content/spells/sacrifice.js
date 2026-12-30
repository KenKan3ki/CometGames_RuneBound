// Runebound Summoner: a minion bursts, and what's left of it hurts.
export default {
  id: "sacrifice",
  type: "spell",
  cls: "summoner",
  only: "staff",
  shapes: ["area"], does: ["damage", "hits", "radius"], noRunes: ["twin"],   // which runes work on it (engine/runes.js)
  element: "nature",
  name: "Sacrifice",
  description: "Your nearest minion bursts into spirit fire and is gone. The healthier it was, the harder it hits. Its mana is yours again.",
  level: 22,
  cost: 5,
  canCast: (ctx) => { const m = ctx.nearestMinion(32); return !m ? "None of your minions is near" : ctx.pressed || ctx.healthShare(m.entity) < 0.5 ? undefined : "~it's still healthy"; },
  icon: { art16: true, glyph: [], colors: ["#0f5560", "#f0821e"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:slime_ball", "minecraft:gunpowder"],
  stats: [{ icon: "damage", value: "3 hearts", caption: "damage" }, { icon: "damage", value: "12 hearts", caption: "at most" }, { icon: "area", value: "4 blocks", caption: "area" }],
  tools: {
    staff: {
      text: "Mobs within 4 blocks of the minion take 3 hearts, plus half of the health it had left, 12 hearts at most. On Hit a mob, only a minion under half health bursts.",
      cast(ctx) {
        const { v } = ctx, m = ctx.nearestMinion(32);
        if (!m) return undefined;
        const at = v.up(m.entity.location, 0.5), r = ctx.area(4), left = m.entity.getComponent("minecraft:health")?.currentValue ?? 0, damage = Math.min(24, 6 + left / 2), big = damage / 24;
        ctx.letGo(m);
        ctx.streak(ctx.origin, at, "nature", { step: 0.6, size: 0.12 });
        for (let k = 0; k < 2; k++) ctx.later(k * 2, () => ctx.wave(at, "nature", { radius: 0.4, count: 40, speed: r * 2.3, size: 0.2 + big * 0.12, life: 0.45 }));
        ctx.burst(at, "nature", { count: 30, speed: 6, size: 0.2, life: 0.6 });
        ctx.smoke(at, "void", { which: "trail", count: 12, speed: 2.2, size: 0.3, radius: 0.7 });
        ctx.sound("random.explode", at, { volume: 0.8, pitch: 1.3 - big * 0.4 });
        ctx.sound("mob.wolf.whine", at, { volume: 0.8, pitch: 0.8 });
        ctx.shake(0.12 + big * 0.12, 0.2);
        let first;
        for (const e of ctx.mobsNear(at, r)) { ctx.apply(e, { damage, knock: 0.7, up: 0.25 }, v.sub(e.location, at), "nature"); first ??= e; }
        return ctx.hitEntity(first) ?? { point: at };
      },
    },
  },
};
