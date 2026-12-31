// Runebound Vanguard: what they did to you, back at them.
export default {
  id: "retaliate",
  type: "spell",
  kind: "hybrid",
  cls: "vanguard",
  only: "mace",
  shapes: ["area"], does: ["damage", "hits", "radius"],   // which runes work on it (engine/runes.js)
  name: "Retaliate",
  description: "Give back what you've just been through: the more you were hurt in the last seconds, the harder it hits everyone around you.",
  level: 15,
  cost: 20,
  charge: 4,
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#3a76d0"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:iron_nugget", "minecraft:redstone"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "at least" }, { icon: "damage", value: "8 hearts", caption: "at most" }, { icon: "time", value: "5 sec", caption: "counted" }, { icon: "area", value: "4 blocks", caption: "area" }],
  tools: {
    mace: {
      text: "Mobs within 4 blocks take half of what you lost in the last 5 seconds, at least 2 hearts and at most 8 hearts.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.area(4), lost = (ctx.state().taken ?? []).filter((t) => ctx.now - t.at <= 100).reduce((t, x) => t + x.n, 0);
        const damage = Math.min(16, Math.max(4, lost / 2 / (ctx.grow ?? 1))), big = (damage - 4) / 12, red = [0.95, 0.2, 0.12];
        for (let k = 0; k < 3; k++) ctx.later(k * 2, () => ctx.wave(v.up(me, 0.5 + k * 0.3), "gold", { radius: 0.5, count: 30, speed: r * (1.6 + k * 0.4), size: 0.16 + big * 0.12, life: 0.45, color: red }));
        ctx.sound("item.shield.block", me, { volume: 1, pitch: 0.6 });
        ctx.sound("random.explode", me, { volume: 0.3 + big * 0.6, pitch: 1.4 - big * 0.5 });
        ctx.shake(0.1 + big * 0.2, 0.2);
        let first;
        for (const e of ctx.mobsNear(me, r)) { ctx.apply(e, { damage, knock: 0.5 + big * 0.5, up: 0.15 }, v.sub(e.location, me), "steel"); first ??= e; }
        ctx.notify(`§cRetaliate: §7${Math.round(damage * (ctx.grow ?? 1)) / 2} hearts`, 30);
        return ctx.hitEntity(first) ?? { point: v.up(me, 1) };
      },
    },
  },
};
