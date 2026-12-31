// Runebound Rogue: look up.
export default {
  id: "knife_rain",
  type: "spell",
  kind: "active",
  cls: "rogue",
  only: "dagger",
  shapes: ["area"], does: ["damage", "hits", "radius", "reach"], noRunes: ["twin", "linger", "pierce"],   // Twin would cost more than the whole bar; which runes work on it (engine/runes.js)
  name: "Knife Rain",
  description: "Throw a handful of knives high into the air. They come down on the spot you picked.",
  level: 33,
  cost: 35,
  icon: { art16: true, glyph: [], colors: ["#c4cbd2", "#2b1d3f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:iron_nugget", "minecraft:iron_nugget", "minecraft:iron_nugget"],
  stats: [{ icon: "damage", value: "1.5 hearts", caption: "each knife" }, { icon: "damage", value: "15", caption: "knives" }, { icon: "area", value: "4 blocks", caption: "area" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    dagger: {
      text: "15 knives fall on a circle 4 blocks around the spot you look at, up to 16 blocks away. Every third one comes down right on a mob. Each knife deals 1.5 hearts to what it hits.",
      cast(ctx) {
        const { v } = ctx, far = ctx.reach(16), e = ctx.foe(far, 0.9), at = ctx.fromImpact ? { ...ctx.center } : ctx.groundAt(e ? { ...e.location } : ctx.ray(far).point), r = ctx.area(4), hit = ctx.sure(), l = ctx.landLater();
        ctx.sound("item.trident.throw", ctx.player.location, { volume: 0.8, pitch: 1.7 });
        ctx.streak(v.up(ctx.player.location, 1.5), v.add(ctx.player.location, { x: 0, y: 7, z: 0 }), "steel", { step: 0.4, size: 0.14 });
        for (let j = 0; j < 20; j++) { const a = j * Math.PI / 10; ctx.glow(v.add(at, { x: Math.cos(a) * r, y: 0.1, z: Math.sin(a) * r }), "steel", { size: 0.13, life: 1 }); }
        for (let k = 0; k < 15; k++) ctx.later(8 + k * 2, () => {
          const under = ctx.mobsNear(at, r), mark = k % 3 === 0 ? under[(k / 3) % (under.length || 1)] : undefined, a = k * 2.4, d = r * Math.sqrt((k + 0.5) / 15);
          const spot = mark ? { ...mark.location } : ctx.groundAt(v.add(at, { x: Math.cos(a) * d, y: 1, z: Math.sin(a) * d }));
          ctx.streak(v.up(spot, 5), v.up(spot, 0.4), "steel", { step: 0.35, size: 0.15, life: 0.2 });
          if (!mark) ctx.model("throwing_knife", v.up(spot, 0.45), { dir: { x: 0.15, y: -1, z: 0.1 }, scale: 0.9, life: 0.9, ground: false });   // it sticks in the ground for a moment
          const got = mark?.isValid ? mark : ctx.mobsNear(spot, 0.8)[0];
          if (got) { hit.apply(got, { damage: 3 }, { x: 0, y: -1, z: 0 }, "steel"); ctx.burst(v.up(got.location, 1.2), "steel", { count: 7, speed: 3, size: 0.12 }); ctx.sound("item.trident.hit", spot, { volume: 0.5, pitch: 1.6 }); l.land(ctx.hitEntity(got)); }
          else { ctx.burst(v.up(spot, 0.1), "steel", { count: 4, speed: 2, size: 0.09 }); ctx.sound("random.bowhit", spot, { volume: 0.4, pitch: 1.7 }); }
        });
        ctx.later(40, () => { l.land({ point: at, block: true }); l.done(); });
        return l.promise;
      },
    },
  },
};
