// Runebound Ranger: shoot, and fly after it.
export default {
  id: "grapple_bolt",
  type: "spell",
  kind: "active",
  cls: "ranger",
  only: "bow",
  shapes: ["move"], does: ["reach"],   // which runes work on it (engine/runes.js)
  subAt: "spot", subText: "pulls you there",
  name: "Grapple Bolt",
  description: "Shoot a hook on a rope. Where it sticks, it pulls you there: up a cliff, over a gap or right to a mob. Made for the crossbow.",
  level: 25,
  cost: 15,
  twinDelay: 60,
  noSplit: true,
  icon: { art16: true, glyph: [], colors: ["#7c7f8a", "#94612f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:tripwire_hook", "minecraft:string"],
  stats: [{ icon: "reach", value: "24 blocks", caption: "reach" }, { icon: "heal", value: "all", caption: "of the fall" }],
  tools: {
    bow: {
      text: "The hook flies up to 24 blocks and pulls you to the block or mob it hits. A fall right after it is healed back.",
      cast(ctx) {
        const { v } = ctx, me = () => v.up(ctx.player.location, 1), l = ctx.landLater(), far = ctx.reach(24);
        const rope = (to) => { const d = v.sub(to, me()), n = Math.max(2, Math.round(v.len(d) / 0.7)); for (let k = 1; k <= n; k++) ctx.glow(v.add(me(), v.scale(d, k / n)), "earth", { size: 0.11, life: 0.16, color: [0.6, 0.45, 0.28] }); };
        const pull = (to) => {
          if (v.dist(to, me()) > far + 1) { ctx.warn("§7Too far for the rope"); return; }
          ctx.flyTo(to);
          ctx.sound("leashknot.place", to, { volume: 1, pitch: 0.8 });
          ctx.burst(to, "steel", { count: 10, speed: 3, size: 0.12 });
          for (let t = 1; t < 30; t += 2) ctx.later(t, () => { if (v.dist(to, me()) > 2) rope(to); });
        };
        if (ctx.fromImpact) { pull(v.up(ctx.center, 0.5)); return ctx.hitEntity(ctx.nearest(3)) ?? { point: ctx.center }; }
        ctx.sound("random.bow", ctx.center, { volume: 1, pitch: 0.7 });
        ctx.shootArrow({ dir: ctx.dir, speed: 3.4, onMob(e) { pull(v.up(e.location, 0.5)); l.land(ctx.hitEntity(e)); }, onBlock(at) { pull(v.up(at, 0.6)); l.land({ point: at, block: true }); l.done(); } });
        ctx.later(50, () => l.done());
        return l.promise;
      },
    },
  },
};
