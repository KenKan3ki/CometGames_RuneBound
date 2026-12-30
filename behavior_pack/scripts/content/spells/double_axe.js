// Runebound Barbarian: two axes that swing in from both sides.
export default {
  id: "double_axe",
  type: "spell",
  kind: "active",
  cls: "barbarian",
  only: "axe",
  shapes: ["shot"], does: ["damage", "hits", "reach"], noRunes: ["pierce", "ricochet"],   // which runes work on it (engine/runes.js)
  name: "Double Axe",
  description: "Throw two axes at once. They fly wide and curve in from both sides until they cross in front of you.",
  level: 12,
  cost: 25,
  icon: { art16: true, glyph: [], colors: ["#94612f", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:stick", "minecraft:stick"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "each axe" }, { icon: "damage", value: "2", caption: "axes" }, { icon: "reach", value: "10 blocks", caption: "reach" }],
  tools: {
    axe: {
      text: "The axes cross 10 blocks away, or at the mob you look at. Each one deals 2 hearts to every mob it touches, and a mob where they cross takes both.",
      cast(ctx) {
        const { v } = ctx, l = ctx.landLater(), sure = ctx.sure(), start = v.up(ctx.player.location, 1.2), far = ctx.reach(10), foe = ctx.foe(far, 0.85);
        const dir = v.norm(v.flat(ctx.aimed(far))), to = foe ? v.up(foe.location, 1) : ctx.fromImpact ? v.up(ctx.center, 1) : v.add(start, v.scale(dir, Math.max(2, (ctx.wall(far, start, dir)?.dist ?? far) - 0.4)));
        const d = v.sub(to, start), side = v.rotY(v.flat(d), 90), wide = Math.min(3.2, v.len(d) * 0.45);
        ctx.sound("item.trident.throw", start, { volume: 0.9, pitch: 0.7 });
        let first = true;
        for (const s of [-1, 1]) {
          const met = new Set(), path = (t) => v.add(v.add(start, v.scale(d, t)), v.scale(side, s * wide * Math.sin(Math.PI * t)));
          const axe = ctx.model("axe", start, { dir });
          for (let t = 0; t <= 12; t++) ctx.later(t, () => {
            const pos = path(t / 10), next = path((t + 1) / 10);   // past the crossing for two more steps
            ctx.glow(pos, "steel", { which: "trail", size: 0.12, life: 0.35 });
            for (const e of ctx.mobsNear(v.up(pos, -1), 1.4)) {
              if (met.has(e.id)) continue;
              met.add(e.id);
              sure.apply(e, { damage: 4, knock: 0.25 }, v.sub(next, pos), "steel");
              if (first) { first = false; ctx.forkFrom(e, dir, 4, "steel"); }
              l.land(ctx.hitEntity(e));
            }
            if (t % 4 === 0) ctx.sound("item.trident.riptide_1", pos, { volume: 0.2, pitch: 1.7 });
            axe?.move(pos, v.sub(next, pos));
            if (t === 12) { axe?.remove(); if (s === 1) l.done(); }
          });
        }
        return l.promise;
      },
    },
  },
};
