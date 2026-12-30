// Runebound Cleric: what heals you heals them.
export default {
  id: "lifelink",
  type: "spell",
  kind: "active",
  cls: "cleric",
  only: "sceptre",
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Lifelink",
  description: "Tie your life to the party member you look at, or the one nearest to you. What your spells heal on you also heals them. Alone, your heals work better on you.",
  level: 22,
  cost: 25,
  canCast: (ctx) => (ctx.pressed || !ctx.running("lifelink") ? undefined : "~still linked"),
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#ffd64f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:gold_nugget", "minecraft:iron_nugget", "minecraft:string"],
  stats: [{ icon: "heal", value: "50%", caption: "for them" }, { icon: "heal", value: "+25%", caption: "alone" }, { icon: "time", value: "10 sec", caption: "lasts" }],
  tools: {
    sceptre: {
      text: "For 10 seconds, 50% of what a skill heals on you also heals the one you're linked to, even when you're at full health. With no party member near, skills heal you 25% more in that time.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player, seen = ctx.ray(16).entity, end = ctx.lasts(200);
        const friend = ctx.isAlly(seen) ? seen : ctx.playersNear(me.location, 16).filter((p) => p.id !== me.id).sort((a, b) => v.dist(a.location, me.location) - v.dist(b.location, me.location))[0];
        ctx.linkTo(friend, end);
        ctx.during("lifelink", end, 10, (k) => {
          const a = v.up(me.location, 1);
          if (!friend) { ctx.orbit(me, "gold", 10, { n: 2, radius: 0.7, size: 0.16 }); return; }
          if (!friend.isValid || v.dist(friend.location, me.location) > 32) return;
          const d = v.sub(v.up(friend.location, 1), a), n = Math.max(3, Math.round(v.len(d) / 0.8));
          for (let j = 0; j <= n; j++) ctx.glow(v.add(v.add(a, v.scale(d, j / n)), { x: 0, y: Math.sin(j / n * Math.PI) * -0.35, z: 0 }), "gold", { size: j % 2 ? 0.17 : 0.1, life: 0.5, color: (j + k) % n === 0 ? [1, 0.3, 0.35] : undefined });   // a chain, with a beat running along it
        });
        for (const p of [me, friend]) if (p) ctx.burst(v.up(p.location, 1.1), "gold", { count: 16, speed: 2.6, size: 0.15, color: [1, 0.35, 0.4] });
        ctx.sound("armor.equip_gold", me.location, { volume: 1, pitch: 1.2 });
        ctx.sound("note.chime", me.location, { volume: 0.8, pitch: 1.5 });
        ctx.notify(friend ? `§6Linked to ${friend.name}` : "§6Your heals are stronger", 40);
        return { point: v.up((friend ?? me).location, 1) };
      },
    },
  },
};
