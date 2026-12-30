// Runebound Rogue: three mobs, three shadows, one dagger.
export default {
  id: "shadow_chain",
  type: "spell",
  kind: "active",
  cls: "rogue",
  only: "dagger",
  shapes: ["move", "strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  name: "Shadow Chain",
  description: "Step out of the shadow behind a mob and strike. Then again behind the next one, and the next.",
  level: 22,
  cost: 30,
  twinDelay: 26,
  noSplit: true,
  icon: { art16: true, glyph: [], colors: ["#2b1d3f", "#7d50d0"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:ender_pearl", "minecraft:string"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "each" }, { icon: "damage", value: "2 more", caption: "mobs" }, { icon: "reach", value: "10 blocks", caption: "reach" }],
  tools: {
    dagger: {
      text: "You appear behind the mob you look at, up to 10 blocks away, then behind 2 more within 8 blocks of it. Each one takes 2 hearts and gives a combo point.",
      cast(ctx) {
        const { v } = ctx, sure = ctx.sure(), l = ctx.landLater(), dark = [0.18, 0.12, 0.25], seen = new Set();
        let next = ctx.foe(ctx.reach(10), 0.8);
        if (!next) { ctx.warn("§7Look at a mob to step behind it"); return undefined; }
        const step = (left) => {
          const e = next, from = { ...ctx.player.location };
          if (!e?.isValid) { l.done(); return; }
          seen.add(e.id);
          const at = { ...e.location }, away = v.norm(v.flat(v.sub(at, from))), to = [1.2, 0.8, 0].map((d) => v.add(at, v.scale(away, d))).find((p) => ctx.block(p)?.isAir && ctx.block(v.up(p, 1))?.isAir) ?? at;
          ctx.smoke(v.up(from, 0.8), "shadow", { count: 9, speed: 1, size: 0.26, radius: 0.4, color: dark });
          ctx.streak(v.up(from, 1), v.up(to, 1), "shadow", { step: 0.35, size: 0.14 });
          ctx.teleport(to, { facingLocation: v.up(at, 1) });
          ctx.sound("mob.endermen.portal", to, { volume: 0.5, pitch: 1.5 + (3 - left) * 0.2 });
          ctx.later(1, () => { if (e.isValid) { (left < 3 ? sure : ctx).apply(e, { damage: 4 }, away, "steel"); ctx.burst(v.up(at, 1.1), "shadow", { count: 10, speed: 3, size: 0.15, color: dark }); ctx.slash("steel", "thrust", 2); ctx.addCombo(1); l.land(ctx.hitEntity(e)); } });
          next = left > 1 ? ctx.mobsNear(at, 8).filter((o) => !seen.has(o.id)).sort((a, b) => v.dist(a.location, at) - v.dist(b.location, at))[0] : undefined;
          if (next) ctx.later(6, () => step(left - 1)); else ctx.later(2, () => l.done());
        };
        step(3);
        return l.promise;
      },
    },
  },
};
