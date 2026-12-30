// Runebound Fighter: round and round, and still walking.
export default {
  id: "blade_dance",
  type: "spell",
  kind: "active",
  cls: "fighter",
  only: "sword",
  shapes: ["area", "move"], does: ["damage", "hits", "radius", "lasts"], noRunes: ["linger"],   // which runes work on it (engine/runes.js)
  name: "Blade Dance",
  description: "You turn with your sword held out, and you're faster while you do. Using it again keeps you turning longer.",
  level: 31,
  cost: 3,
  canCast: (ctx) => (ctx.pressed || !ctx.running("blade_dance") ? undefined : "~still dancing"),
  icon: { art16: true, glyph: [], colors: ["#a4d2f8", "#ffd64f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:feather", "minecraft:sugar"],
  stats: [{ icon: "damage", value: "1.5 hearts", caption: "each turn" }, { icon: "damage", value: "twice", caption: "a second" }, { icon: "time", value: "3 sec", caption: "lasts" }, { icon: "area", value: "3 blocks", caption: "area" }],
  tools: {
    sword: {
      text: "For 3 seconds you have Speed I, and mobs within 3 blocks of you take 1.5 hearts twice a second.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, r = ctx.area(3), hit = ctx.ticking(), first = ctx.mobsNear(ctx.here, r)[0];
        ctx.effect(p, "speed", 60, 0);
        ctx.during("blade_dance", ctx.lasts(60), 10, (k) => {
          const me = p.location;
          for (let a = 0; a < 8; a++) ctx.later(a, () => { for (const s of [0, Math.PI]) { const w = a * 0.785 + s + k; for (let d = 0.5; d <= 1; d += 0.25) ctx.glow(v.add(p.location, { x: Math.cos(w) * r * d * 0.9, y: 1.1 + (k % 2) * 0.2, z: Math.sin(w) * r * d * 0.9 }), d > 0.9 ? "gold" : "steel", { size: 0.24, life: 0.18 }); } });   // two blades of light
          ctx.sound("item.spear.attack_miss", me, { volume: 0.8, pitch: 1.1 + (k % 2) * 0.25 });
          for (const e of ctx.mobsNear(me, r)) { hit.apply(e, { damage: 3 }, v.sub(e.location, me), "steel"); ctx.burst(v.up(e.location, 1), "steel", { count: 5, speed: 3, size: 0.12 }); }
        });
        return ctx.hitEntity(first) ?? { point: v.up(p.location, 1) };
      },
    },
  },
};
