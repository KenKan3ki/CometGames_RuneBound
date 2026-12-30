// Runebound Cleric: holy ground, wherever you walk.
export default {
  id: "consecrate",
  type: "spell",
  kind: "hybrid",
  cls: "cleric",
  only: "sceptre",
  shapes: ["area"], does: ["damage", "hits", "radius", "lasts"], noRunes: ["linger"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Consecrate",
  description: "The ground around you becomes holy, and it follows you. Mobs that stand on it burn in its light, undead most of all.",
  level: 24,
  cost: 35,
  charge: 5,
  canCast: (ctx) => (ctx.pressed || !ctx.running("consecrate") ? undefined : "~still holy"),
  icon: { art16: true, glyph: [], colors: ["#ffd64f", "#e6a817"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:gold_ingot", "minecraft:glowstone_dust", "minecraft:glowstone_dust"],
  stats: [{ icon: "damage", value: "1 heart", caption: "a second" }, { icon: "damage", value: "2 hearts", caption: "undead" }, { icon: "time", value: "8 sec", caption: "lasts" }, { icon: "area", value: "4 blocks", caption: "area" }],
  tools: {
    sceptre: {
      text: "For 8 seconds, mobs within 4 blocks of you take 1 heart a second, or 2 hearts if they're undead.",
      cast(ctx) {
        const { v } = ctx, r = ctx.area(4), hit = ctx.ticking(), first = ctx.mobsNear(ctx.here, r)[0];
        ctx.during("consecrate", ctx.lasts(160), 10, (k) => {
          const me = ctx.player.location;
          ctx.wave(v.up(me, 0.1), "gold", { radius: r * 0.95, count: 34, speed: 0.05, size: 0.16, life: 0.55 });
          for (const [x, z] of [[1, 0], [0, 1]]) for (let d = -3; d <= 3; d++) ctx.glow(v.add(me, { x: x * d * r / 3.6, y: 0.1, z: z * d * r / 3.6 }), "holy", { size: 0.2, life: 0.5 });   // a cross on the ground
          if (k % 2) return;
          ctx.rise(me, "holy", { count: 10, radius: r * 0.7, size: 0.14, life: 0.9 });
          for (const e of ctx.mobsNear(me, r)) { hit.apply(e, { damage: 2 }, v.sub(e.location, me), "holy"); ctx.rise(e.location, "gold", { count: 5, radius: 0.3, size: 0.14, life: 0.5 }); }
        });
        ctx.sound("beacon.activate", ctx.here, { volume: 1, pitch: 1.1 });
        ctx.sound("note.bell", ctx.here, { volume: 0.8, pitch: 0.9 });
        return ctx.hitEntity(first) ?? { point: v.up(ctx.player.location, 1) };
      },
    },
  },
};
