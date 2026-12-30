// Runebound Ranger: the sky goes dark.
export default {
  id: "sky_volley",
  type: "spell",
  kind: "active",
  cls: "ranger",
  only: "bow",
  shapes: ["area"], does: ["damage", "hits", "radius", "reach"], noRunes: ["twin", "pierce", "fork", "ricochet", "linger"],   // Twin would cost more than the whole bar; which runes work on it (engine/runes.js)
  name: "Sky Volley",
  description: "Send a whole quiver up. It all comes down on one place.",
  level: 44,
  cost: 50,
  icon: { art16: true, glyph: [], colors: ["#a4d2f8", "#94612f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:arrow", "minecraft:arrow", "minecraft:feather"],
  stats: [{ icon: "damage", value: "40", caption: "arrows" }, { icon: "damage", value: "2 hearts", caption: "each" }, { icon: "time", value: "4 sec", caption: "lasts" }, { icon: "reach", value: "40 blocks", caption: "reach" }, { icon: "area", value: "6 blocks", caption: "area" }],
  tools: {
    bow: {
      text: "Aim at a spot up to 40 blocks away. 40 arrows fall over 4 seconds on a circle of 6 blocks around it, and every fourth one comes down right on a mob in it. Each one deals about 2 hearts.",
      cast(ctx) {
        const { v } = ctx, l = ctx.landLater(), at = ctx.fromImpact ? { ...ctx.center } : ctx.groundAt(ctx.ray(ctx.reach(40)).point), r = ctx.area(6);
        ctx.sound("random.bow", ctx.center, { volume: 1, pitch: 0.6 });
        for (let k = 0; k < 6; k++) ctx.later(k, () => { ctx.sound("random.bow", ctx.center, { volume: 0.6, pitch: 1 + k * 0.08 }); ctx.streak(v.up(ctx.player.location, 1.6), v.add(ctx.player.location, { x: (k - 2.5) * 0.5, y: 8, z: 0 }), "steel", { step: 0.6, size: 0.12 }); });
        for (let t = 0; t < 90; t += 20) ctx.later(t + 1, () => { for (let j = 0; j < 24; j++) { const a = j * Math.PI / 12; ctx.glow(v.add(at, { x: Math.cos(a) * r, y: 0.15, z: Math.sin(a) * r }), "nature", { size: 0.2, life: 1.05 }); } });
        for (let k = 0; k < 40; k++) ctx.later(8 + k * 2, () => {
          const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * r, under = k % 4 === 0 ? ctx.mobsNear(at, r) : [], e = under[(k / 4) % (under.length || 1)];
          let from = { x: at.x + Math.cos(a) * d, y: at.y + 14, z: at.z + Math.sin(a) * d };
          if (e) { let go = { x: 0, z: 0 }; try { go = e.getVelocity(); } catch { /* it stands */ } from = { x: e.location.x + go.x * 7, y: e.location.y + 14, z: e.location.z + go.z * 7 }; }
          ctx.shootArrow({ from, dir: { x: 0, y: -1, z: 0 }, speed: 1.8, straight: true, full: 3.6, onMob(m) { l.land(ctx.hitEntity(m)); } });
          if (k % 4 === 0) ctx.sound("random.bow", from, { volume: 0.4, pitch: 1.4 });
        });
        ctx.later(110, () => l.done());
        return l.promise;
      },
    },
  },
};
