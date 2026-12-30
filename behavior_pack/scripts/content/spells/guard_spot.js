// Runebound Summoner: your minions stay and guard a place.
export default {
  id: "guard_spot",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["summon"], does: [],   // which runes work on it (engine/runes.js)
  subAt: "spot", subText: "does the same",
  element: "nature",
  name: "Guard Spot",
  description: "Send your minions to a spot, and they stay there and fight what comes close. Use it again to call them back to you.",
  level: 5,
  cost: 5,
  canCast: (ctx) => (!ctx.minions().length ? "You have no minions" : undefined),
  icon: { art16: true, glyph: [], colors: ["#0f5560", "#2aaab4"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:stick", "minecraft:lapis_lazuli"],
  stats: [{ icon: "reach", value: "24 blocks", caption: "reach" }, { icon: "reach", value: "40 blocks", caption: "too far" }],
  tools: {
    staff: {
      text: "Aim at a spot up to 24 blocks away. There they fight any monster that comes close, whatever mode they're in. If you go more than 40 blocks from it, your minions come back to you. The Rune Sentinel can't move, so it stays where it is.",
      cast(ctx) {
        const { v, player } = ctx, guards = ctx.guards();
        if (guards.length) {   // call them back
          for (const m of guards) { ctx.unpost(m); try { m.entity.teleport(v.up(player.location, m.type === "mcrpg:wisp" ? 1.5 : 0.1)); } catch { /* blocked */ } ctx.rise(m.entity.location, "nature", { count: 10, radius: 0.5, size: 0.12, life: 0.6 }); }
          ctx.sound("random.orb", player.location, { volume: 0.8, pitch: 1.4 });
          ctx.notify("§aYour minions follow you again", 40);
          return { point: v.up(player.location, 1) };
        }
        const seen = ctx.ray(24), aim = ctx.fromImpact ? { block: true, point: ctx.center, face: "Up" } : seen.entity && ctx.isMyPet(seen.entity) ? ctx.wall(24) ?? {} : seen;   // look past your own minions
        const hit = aim.entity ? aim.entity.location : aim.block ? aim.point : ctx.wall(60, aim.point, { x: 0, y: -1, z: 0 })?.point;   // too far or in the sky: the ground under it
        if (!hit) { ctx.refund(); return undefined; }
        // a step back from a wall, then on the ground
        const spot = ctx.groundAt(aim.entity || aim.face === "Up" ? hit : v.sub(hit, v.scale(ctx.flatDir, 0.8)));
        const list = ctx.minions();
        let sent = 0;
        list.forEach((m, k) => { const a = (k / list.length) * Math.PI * 2, r = list.length > 1 ? 1.3 : 0; if (ctx.sendToPost(m, ctx.groundAt({ x: spot.x + Math.cos(a) * r, y: spot.y + 0.1, z: spot.z + Math.sin(a) * r }))) sent++; });
        if (!sent) { ctx.refund(); return undefined; }   // a Rune Sentinel can't leave its place
        for (let k = 0; k < 3; k++) ctx.later(k * 5 + 1, () => ctx.wave(v.up(spot, 0.15), "nature", { radius: 2 - k * 0.5, count: 30, speed: 0.1, size: 0.17, life: 0.9 }));
        ctx.rise(spot, "void", { count: 18, radius: 1.2, size: 0.13, life: 1 });
        ctx.sound("beacon.activate", spot, { volume: 0.7, pitch: 1.6 });
        const woke = ctx.orders() === "standby"; if (woke) ctx.setOrders("sight");
        ctx.notify(`§aYour minions guard this spot${woke ? ". §7They're off standby" : ""}`, 40);
        return { point: v.up(spot, 1) };
      },
    },
  },
};
