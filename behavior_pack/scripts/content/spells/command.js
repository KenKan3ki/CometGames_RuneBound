// Runebound Summoner: point your minions at a mob, or call them back to you.
export default {
  id: "command",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["strike"], does: ["reach", "target"],   // which runes work on it (engine/runes.js)
  subText: "makes them faster for half as long",
  element: "nature",
  name: "Command",
  description: "Send your minions at the mob you look at. Crouch while you use it to call them back to you instead.",
  level: 4,
  cost: 5,
  icon: { art16: true, glyph: [], colors: ["#4fae3a", "#e8ffd0"] },
  recipe: ["minecraft:paper", "minecraft:lead"],
  canCast(ctx) { return ctx.minions().length ? undefined : "You have no minions"; },
  stats: [{ icon: "reach", value: "24 blocks", caption: "reach" }, { icon: "time", value: "3 sec", caption: "faster" }],
  tools: {
    staff: {
      text: "Your minions attack the mob you look at (up to 24 blocks away) and run faster for 3 seconds, whatever mode they're in. After that they go back to it. Crouch + use: they teleport back to your side. To send one away and free its mana, touch it with an empty hand.",
      cast(ctx) {
        const { v, player } = ctx, mine = ctx.minions();
        if (player.isSneaking) {
          for (const m of mine) {
            ctx.unpost(m);   // Guard Spot ends
            try { m.entity.teleport(v.up(player.location, m.type === "mcrpg:wisp" ? 1.5 : 0.1)); } catch { /* blocked */ }
            ctx.rise(m.entity.location, "nature", { count: 10, radius: 0.5, size: 0.12, life: 0.6 });
          }
          ctx.sound("random.orb", player.location, { volume: 0.8, pitch: 1.4 });
          ctx.notify(`§aYour minions come back to you`, 30);
          return { point: v.up(player.location, 1) };
        }
        const aim = ctx.fromImpact ? { entity: ctx.nearest(3) } : ctx.ray(ctx.reach(24));
        const target = aim.entity;
        if (!target || !ctx.isFoe(target) || mine.some((m) => m.id === target.id)) {
          ctx.warn("§eLook at a mob to send your minions at it", 40);
          return;
        }
        ctx.sendAt(target);
        for (const m of mine) {
          ctx.effect(m.entity, "speed", 60, 1);
          const from = v.up(m.entity.location, 0.6), to = v.up(target.location, 0.8), d = v.sub(to, from), len = Math.hypot(d.x, d.y, d.z);
          for (let t = 0; t < len; t += 0.8) ctx.fx("minecraft:villager_happy", v.add(from, v.scale(d, t / len)));
        }
        for (const r of ctx.mod.runes ?? []) r.onHit?.(ctx, target, 0, ctx.dir);   // Pack Tactics
        ctx.sound("mob.wolf.bark", target.location, { volume: 0.8, pitch: 1.1 });
        return { point: v.up(target.location, 1), entity: target };
      },
    },
  },
};
