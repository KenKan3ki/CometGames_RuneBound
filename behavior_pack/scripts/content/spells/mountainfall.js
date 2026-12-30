// Runebound Vanguard: they look up. It's too late.
export default {
  id: "mountainfall",
  type: "spell",
  kind: "active",
  cls: "vanguard",
  only: "mace",
  shapes: ["move", "area"], does: ["damage", "hits", "radius", "reach"], noRunes: ["twin"],   // Twin would cost more than the whole bar; which runes work on it (engine/runes.js)
  name: "Mountainfall",
  description: "Leap so high that they lose sight of you. Then look at the spot, and come down on it like a mountain. The fall doesn't hurt you.",
  level: 50,
  cost: 66,
  twinDelay: 90,
  noSplit: true,
  icon: { art16: true, glyph: [], colors: ["#7c7f8a", "#94612f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:iron_block", "minecraft:feather", "minecraft:cobblestone"],
  stats: [{ icon: "damage", value: "10 hearts", caption: "middle" }, { icon: "damage", value: "5 hearts", caption: "outside" }, { icon: "area", value: "8 blocks", caption: "area" }, { icon: "reach", value: "20 blocks", caption: "up" }, { icon: "reach", value: "12 blocks", caption: "far" }],
  tools: {
    mace: {
      text: "You leap about 20 blocks up and come down where you look, up to 12 blocks away. Mobs within 3 blocks of that spot take 10 hearts, and mobs within 8 blocks take 5 hearts. All of them are thrown back.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, me = { ...p.location }, r = ctx.area(8), sure = ctx.sure();
        let down = false;
        ctx.sound("mace.smash_air", me, { volume: 1, pitch: 0.5 }); ctx.sound("wind_charge.burst", me, { volume: 1, pitch: 0.6 }); ctx.shake(0.15, 0.3);
        ctx.wave(v.up(me, 0.1), "earth", { radius: 0.5, count: 34, speed: 6, size: 0.24, life: 0.4 }); ctx.smoke(v.up(me, 0.1), "earth", { count: 18, speed: 3.5, size: 0.36, radius: 1, color: [0.6, 0.55, 0.48] });
        ctx.later(20, () => ctx.notify("§6Look where you want to land", 30));
        for (let t = 2; t < 70; t += 2) ctx.later(t, () => {
          if (down) return;
          const c = p.location;
          if (t < 27) { ctx.wave(v.up(c, 0.2), "wind", { radius: 0.5, count: 8, speed: 0.6, size: 0.16, life: 0.35 }); return; }
          for (let h = 0; h < 5; h++) for (let j = 0; j < 3 + h; j++) { const a = j * 6.28 / (3 + h) + t; ctx.glow(v.add(c, { x: Math.cos(a) * h * 0.42, y: h * 0.75 - 0.3, z: Math.sin(a) * h * 0.42 }), "earth", { size: 0.5, life: 0.14, color: h > 3 ? [0.92, 0.94, 1] : [0.45, 0.43, 0.42] }); }   // a mountain, tip down, round you
        });
        return ctx.leap({ up: 1.95, top: 27, range: 12, slam(at) {
          down = true;
          for (let k = 0; k < 3; k++) ctx.later(k * 2, () => ctx.wave(v.up(at, 0.15 + k * 0.3), "earth", { radius: 0.6, count: 52, speed: r * 2.4, size: 0.32, life: 0.5 }));
          for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ctx.debris(v.add(at, { x: Math.cos(a) * r * 0.5, y: 0.1, z: Math.sin(a) * r * 0.5 }), "earth", { count: 8, speed: 8, size: 0.14 }); if (k % 2) ctx.spike(v.add(at, { x: Math.cos(a) * 3, y: 0, z: Math.sin(a) * 3 }), "stone"); }
          ctx.smoke(v.up(at, 0.3), "earth", { count: 22, speed: 4, size: 0.45, radius: 2, color: [0.55, 0.5, 0.45] });
          ctx.sound("mace.heavy_smash_ground", at, { volume: 1, pitch: 0.5 }); ctx.sound("random.explode", at, { volume: 1, pitch: 0.6 });
          ctx.shake(0.5, 0.6);
          let first;
          for (const e of ctx.mobsNear(at, r)) { const near = v.dist(e.location, at) <= 3; sure.apply(e, { damage: near ? 20 : 10, knock: near ? 1.2 : 0.8, up: 0.45 }, v.sub(e.location, at), "steel"); first ??= e; }
          return ctx.hitEntity(first) ?? { point: v.up(at, 0.5) };
        } });
      },
    },
  },
};
