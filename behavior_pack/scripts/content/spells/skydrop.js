// Runebound Vanguard: ten blocks up, then down where it hurts.
export default {
  id: "skydrop",
  type: "spell",
  kind: "active",
  cls: "vanguard",
  only: "mace",
  shapes: ["move", "area"], does: ["damage", "hits", "radius", "reach"],   // which runes work on it (engine/runes.js)
  name: "Skydrop",
  description: "Leap high above the fight, look at the spot you want, and drop on it like a rock. The fall doesn't hurt you.",
  level: 27,
  cost: 35,
  twinDelay: 70,
  noSplit: true,
  icon: { art16: true, glyph: [], colors: ["#a4d2f8", "#94612f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:feather", "minecraft:cobblestone"],
  stats: [{ icon: "damage", value: "5 hearts", caption: "damage" }, { icon: "area", value: "4 blocks", caption: "area" }, { icon: "reach", value: "10 blocks", caption: "up and far" }],
  tools: {
    mace: {
      text: "You leap about 10 blocks up and come down where you look, up to 10 blocks away. Mobs within 4 blocks of that spot take 5 hearts and are thrown back.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location, r = ctx.area(4), sure = ctx.sure();
        ctx.sound("mace.smash_air", me, { volume: 1, pitch: 0.7 });
        ctx.sound("wind_charge.burst", me, { volume: 0.8, pitch: 0.8 });
        ctx.smoke(v.up(me, 0.1), "wind", { count: 14, speed: 3, size: 0.3, radius: 0.8 });
        ctx.later(15, () => ctx.notify("§6Look where you want to land", 25));
        let down = false;
        for (let t = 2; t < 60; t += 2) ctx.later(t, () => { if (!down) ctx.wave(v.up(ctx.player.location, 0.2), t > 18 ? "steel" : "wind", { radius: 0.4, count: 8, speed: 0.6, size: 0.14, life: 0.35 }); });
        return ctx.leap({ up: 1.35, top: 18, range: 10, slam(at) {
          down = true;
          ctx.wave(v.up(at, 0.15), "earth", { radius: 0.6, count: 46, speed: r * 2.4, size: 0.26, life: 0.5 });
          for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ctx.debris(v.add(at, { x: Math.cos(a) * r * 0.5, y: 0.1, z: Math.sin(a) * r * 0.5 }), "earth", { count: 6, speed: 6, size: 0.11 }); }
          ctx.smoke(v.up(at, 0.2), "earth", { count: 14, speed: 3, size: 0.32, radius: 1.2, color: [0.55, 0.5, 0.45] });
          ctx.sound("mace.heavy_smash_ground", at, { volume: 1, pitch: 0.8 }); ctx.sound("random.explode", at, { volume: 0.7, pitch: 0.9 });
          ctx.shake(0.3, 0.35);
          let first;
          for (const e of ctx.mobsNear(at, r)) { sure.apply(e, { damage: 10, knock: 0.9, up: 0.35 }, v.sub(e.location, at), "steel"); first ??= e; }
          return ctx.hitEntity(first) ?? { point: v.up(at, 0.5) };
        } });
      },
    },
  },
};
