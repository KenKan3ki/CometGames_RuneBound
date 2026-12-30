// Runebound Mage: the sky throws ice.
export default {
  id: "comet_shower",
  type: "spell",
  kind: "active",
  cls: "mage",
  only: "wand",
  shapes: ["area"], does: ["damage", "hits", "radius", "reach"], noRunes: ["linger", "pierce"],   // which runes work on it (engine/runes.js)
  element: "frost",
  name: "Comet Shower",
  description: "Pull a dozen comets of ice out of the night sky. They come down one after the other on the place you picked.",
  level: 44,
  cost: 75,
  twinDelay: 40,
  icon: { art16: true, glyph: [], colors: ["#a4d2f8", "#eef1f3"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:packed_ice", "minecraft:snowball", "minecraft:ender_pearl"],
  stats: [{ icon: "damage", value: "12", caption: "comets" }, { icon: "damage", value: "3 hearts", caption: "each" }, { icon: "time", value: "4 sec", caption: "lasts" }, { icon: "area", value: "7 blocks", caption: "area" }, { icon: "reach", value: "20 blocks", caption: "reach" }],
  tools: {
    wand: {
      text: "Aim at a spot up to 20 blocks away. 12 comets fall over 4 seconds on a circle of 7 blocks around it, and every second one comes down right on a mob. Each one takes 3 hearts from mobs within 2 blocks of where it lands, and chills them. Breaks no blocks.",
      cast(ctx) {
        const { v } = ctx, far = ctx.reach(20), e = ctx.foe(far, 0.9), at = ctx.fromImpact ? { ...ctx.center } : ctx.groundAt(e ? { ...e.location } : ctx.ray(far).point), r = ctx.area(7), hit = ctx.sure(), l = ctx.landLater();
        ctx.sound("mob.breeze.shoot", at, { volume: 1, pitch: 0.5 }); ctx.sound("beacon.power", at, { volume: 0.7, pitch: 1.6 });
        for (let t = 0; t < 80; t += 20) ctx.later(t + 1, () => { for (let j = 0; j < 26; j++) { const a = j * Math.PI / 13; ctx.glow(v.add(at, { x: Math.cos(a) * r, y: 0.12, z: Math.sin(a) * r }), "frost", { size: 0.17, life: 1.05 }); } });
        for (let k = 0; k < 12; k++) ctx.later(2 + k * 7, () => {
          const under = ctx.mobsNear(at, r), mark = k % 2 === 0 ? under[(k / 2) % (under.length || 1)] : undefined, a = k * 2.4, d = r * Math.sqrt((k + 0.5) / 12);
          const spot = () => (mark?.isValid ? { ...mark.location } : ctx.groundAt(v.add(at, { x: Math.cos(a) * d, y: 1, z: Math.sin(a) * d })));
          const sky = v.add(spot(), { x: -4.5, y: 13, z: -2.5 });
          for (let t = 0; t < 6; t++) ctx.later(t, () => {   // it comes in at a slant, with a tail
            const to = spot(), head = v.add(sky, v.scale(v.sub(to, sky), (t + 1) / 6));
            ctx.glow(head, "frost", { size: 0.95, life: 0.12 }); ctx.streak(v.add(head, { x: -1.6, y: 4.3, z: -0.9 }), head, "frost", { step: 0.5, size: 0.3, life: 0.28 });
          });
          ctx.later(6, () => {
            const to = spot();
            ctx.shard(v.up(to, 0.5), "frost", { count: 16, speed: 6 }); ctx.wave(v.up(to, 0.2), "frost", { radius: 0.4, count: 24, speed: 6, size: 0.2, life: 0.35 });
            ctx.smoke(v.up(to, 0.4), "frost", { count: 5, speed: 1.5, size: 0.4, radius: 0.6, color: [0.85, 0.93, 1] });
            ctx.sound("random.glass", to, { volume: 0.9, pitch: 0.7 }); ctx.sound("random.explode", to, { volume: 0.35, pitch: 1.6 });
            for (const m of ctx.mobsNear(to, 2)) { hit.apply(m, { damage: 6, slow: [40, 1] }, v.sub(m.location, to), "frost"); l.land(ctx.hitEntity(m)); }
          });
        });
        ctx.later(90, () => { l.land({ point: at, block: true }); l.done(); });
        return l.promise;
      },
    },
  },
};
