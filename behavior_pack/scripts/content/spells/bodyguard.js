// Runebound Vanguard: hits meant for a friend, on you instead.
export default {
  id: "bodyguard",
  type: "spell",
  kind: "active",
  cls: "vanguard",
  only: "mace",
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  name: "Bodyguard",
  description: "Stand in for the party member you look at, or the one nearest to you. Half of every hit they take lands on you, and it fills your Resolve. Alone, you look after yourself.",
  level: 22,
  cost: 25,
  canCast: (ctx) => (ctx.pressed || !ctx.running("bodyguard") ? undefined : "~still on"),
  icon: { art16: true, glyph: [], colors: ["#3a76d0", "#e6a817"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:gold_nugget", "minecraft:leather"],
  stats: [{ icon: "heal", value: "50%", caption: "you take" }, { icon: "time", value: "10 sec", caption: "lasts" }, { icon: "reach", value: "32 blocks", caption: "from you" }],
  tools: {
    mace: {
      text: "For 10 seconds, 50% of what mobs do to them within 32 blocks is healed back, and you take it, but never your last half heart. With no party member near, you get Resistance I instead.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player, seen = ctx.ray(16).entity, end = ctx.lasts(200);
        const friend = ctx.isAlly(seen) ? seen : ctx.playersNear(me.location, 16).filter((p) => p.id !== me.id).sort((a, b) => v.dist(a.location, me.location) - v.dist(b.location, me.location))[0];
        const ring = (p) => { for (let k = 0; k < 10; k++) { const a = k * 0.628; ctx.glow(v.add(p.location, { x: Math.cos(a) * 0.8, y: 0.2, z: Math.sin(a) * 0.8 }), "gold", { size: 0.14, life: 0.8 }); } };
        if (friend) {
          ctx.guardFriend(friend, end, ({ damage }) => {
            if (!ctx.near(friend, 32)) return;
            ctx.takeFor(damage);
            ctx.streak(v.up(friend.location, 1), v.up(me.location, 1), "gold", { step: 0.35, size: 0.14 });
            ctx.sound("item.shield.block", me.location, { volume: 0.9, pitch: 0.8 });
          });
          ctx.streak(v.up(me.location, 1), v.up(friend.location, 1), "gold", { step: 0.3, size: 0.16 });
          ctx.notify(`§6You guard ${friend.name}`, 40);
        } else ctx.effect(me, "resistance", 200, 0);
        ctx.during("bodyguard", end, 18, () => { ring(me); if (friend?.isValid) ring(friend); });
        ctx.sound("armor.equip_iron", me.location, { volume: 1, pitch: 0.9 });
        ctx.sound("item.shield.block", me.location, { volume: 0.7, pitch: 0.7 });
        return { point: v.up((friend ?? me).location, 1) };
      },
    },
  },
};
