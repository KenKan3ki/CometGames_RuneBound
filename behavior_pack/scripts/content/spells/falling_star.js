// Runebound Fighter: up into the air, and down like a star.
export default {
  id: "falling_star",
  type: "spell",
  kind: "active",
  cls: "fighter",
  only: "sword",
  shapes: ["move", "area"], does: ["damage", "hits", "radius"],   // which runes work on it (engine/runes.js)
  name: "Falling Star",
  description: "Leap high into the air and come down sword first, like a falling star. The fall itself doesn't hurt you.",
  level: 25,
  cost: 2,
  twinDelay: 60,
  noSplit: true,
  icon: { art16: true, glyph: [], colors: ["#ffd64f", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:feather", "minecraft:redstone"],
  stats: [{ icon: "damage", value: "4 hearts", caption: "damage" }, { icon: "reach", value: "6 blocks", caption: "up" }, { icon: "area", value: "3 blocks", caption: "area" }],
  tools: {
    sword: {
      text: "You leap about 6 blocks up. Mobs within 3 blocks of where you land take about 4 hearts and are knocked back.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location, r = ctx.area(3), sure = ctx.sure();
        ctx.sound("item.trident.riptide_1", me, { volume: 0.7, pitch: 1.3 });
        ctx.wave(v.up(me, 0.1), "gold", { radius: 0.4, count: 20, speed: 3, size: 0.15, life: 0.35 });
        let down = false;
        for (let t = 1; t < 50; t++) ctx.later(t, () => { if (!down) ctx.glow(v.up(ctx.player.location, 0.5), t > 11 ? "fire" : "gold", { size: t > 11 ? 0.36 : 0.2, life: 0.45 }); });
        return ctx.leap({ up: 0.98, top: 11, slam(at) {
          down = true;
          for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4; ctx.streak(v.up(at, 0.15), v.add(at, { x: Math.cos(a) * r, y: 0.15, z: Math.sin(a) * r }), "gold", { step: 0.3, size: 0.18 }); }   // a five-pointed star
          ctx.wave(v.up(at, 0.2), "fire", { radius: 0.5, count: 32, speed: r * 2.3, size: 0.18, life: 0.4 });
          ctx.debris(v.up(at, 0.1), "earth", { count: 16, speed: 5, size: 0.1 });
          ctx.sound("mace.smash_ground", at, { volume: 1, pitch: 1 }); ctx.sound("random.explode", at, { volume: 0.4, pitch: 1.4 });
          ctx.shake(0.2, 0.25);
          let first;
          for (const e of ctx.mobsNear(at, r)) { sure.apply(e, { damage: 6.4, knock: 0.6, up: 0.25 }, v.sub(e.location, at), "steel"); first ??= e; }
          return ctx.hitEntity(first) ?? { point: v.up(at, 0.5) };
        } });
      },
    },
  },
};
