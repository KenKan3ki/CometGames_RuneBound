// Runebound Summoner: a minion that catches you when you fall.
export default {
  id: "soft_perch",
  type: "spell",
  cls: "summoner",
  only: "staff",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["heal"], noRunes: ["overflow", "steady"],   // which runes work on it (engine/runes.js)
  element: "nature",
  name: "Soft Perch",
  description: "Your nearest minion catches you when you fall. Made for armor, on Land. On a weapon, it waits for your next fall.",
  level: 18,
  cost: 5,
  canCast: (ctx) => (ctx.nearestMinion(24) ? undefined : "None of your minions is near"),
  icon: { art16: true, glyph: [], colors: ["#a2f2ea", "#94612f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:slime_ball", "minecraft:feather"],
  stats: [{ icon: "heal", value: "all", caption: "of the fall" }, { icon: "reach", value: "24 blocks", caption: "your minion" }, { icon: "time", value: "10 sec", caption: "it waits" }],
  tools: {
    staff: {
      text: "If one of your minions is within 24 blocks, what the fall cost you is healed back. On a weapon, it's your next fall within 10 seconds.",
      cast(ctx) {
        const { v } = ctx, m = ctx.nearestMinion(24), me = ctx.player.location;
        if (!m) return undefined;
        const now = ctx.softLanding();
        if (now) { try { m.entity.teleport(v.add(me, v.scale(v.rotY(ctx.flatDir, 100), 1))); } catch { /* blocked */ } }
        for (let k = 0; k < 14; k++) { const a = k * 0.449; ctx.glow(v.add(me, { x: Math.cos(a) * 0.8, y: 0.12 + (k % 2) * 0.12, z: Math.sin(a) * 0.8 }), "nature", { size: 0.19, life: 0.9 }); }   // a nest of light
        ctx.rise(m.entity.location, "nature", { count: 10, radius: 0.5, size: 0.13, life: 0.8 });
        ctx.sound("mob.parrot.fly", me, { volume: 0.9, pitch: 0.9 });
        if (!now) ctx.notify("§aYour minion will catch your next fall", 40);
        return { point: v.up(me, 1) };
      },
    },
  },
};
