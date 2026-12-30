// Runebound Ranger: this is your forest now.
export default {
  id: "hunting_ground",
  type: "spell",
  kind: "active",
  cls: "ranger",
  only: "bow",
  shapes: ["area"], does: ["hits", "radius", "lasts", "reach"], noRunes: ["linger"],   // which runes work on it (engine/runes.js)
  element: "nature",
  name: "Hunting Ground",
  description: "Mark a wide circle as yours. Mobs in it are slow, and your arrows find the soft spots.",
  level: 41,
  cost: 45,
  icon: { art16: true, glyph: [], colors: ["#55a036", "#94612f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:arrow", "minecraft:oak_leaves", "minecraft:bone"],
  stats: [{ icon: "damage", value: "+25%", caption: "arrows" }, { icon: "time", value: "12 sec", caption: "lasts" }, { icon: "area", value: "10 blocks", caption: "area" }, { icon: "reach", value: "32 blocks", caption: "reach" }],
  tools: {
    bow: {
      text: "A circle 10 blocks around the spot you look at, up to 32 blocks away, for 12 seconds. Mobs in it get Slowness I and take 25% more damage from your arrows, your pets and your skills.",
      cast(ctx) {
        const { v } = ctx, far = ctx.reach(32), e = ctx.foe(far, 0.95), at = ctx.fromImpact ? { ...ctx.center } : ctx.groundAt(e ? { ...e.location } : ctx.ray(far).point), r = ctx.area(10), end = ctx.lasts(240), first = ctx.mobsNear(at, r)[0];
        ctx.sound("mob.wolf.growl", at, { volume: 1, pitch: 0.8 }); ctx.sound("note.didgeridoo", ctx.player.location, { volume: 0.8, pitch: 0.8 });
        for (let t = 0; t < end; t += 20) ctx.later(t + 1, () => {
          for (let j = 0; j < 28; j++) { const a = j * Math.PI / 14 + t * 0.004; ctx.glow(ctx.groundAt(v.add(at, { x: Math.cos(a) * r * 0.97, y: 1, z: Math.sin(a) * r * 0.97 })), "nature", { size: 0.26, life: 1.1 }); }
          const paw = (c) => { ctx.glow(c, "nature", { size: 0.4, life: 1.1 }); for (let k = -1; k <= 1; k++) ctx.glow(v.add(c, { x: k * 0.32, y: 0, z: 0.42 - Math.abs(k) * 0.12 }), "nature", { size: 0.2, life: 1.1 }); };
          paw(v.up(at, 0.12));
          for (const m of ctx.mobsNear(at, r)) {
            if (t === 0) ctx.apply(m, { slow: [30, 0] }, v.sub(m.location, at), "nature"); else { try { m.addEffect("slowness", 30, { amplifier: 0 }); } catch { /* immune */ } }
            ctx.hunt(m, 21);
          }
        });
        return ctx.hitEntity(first) ?? { point: v.up(at, 0.5) };
      },
    },
  },
};
