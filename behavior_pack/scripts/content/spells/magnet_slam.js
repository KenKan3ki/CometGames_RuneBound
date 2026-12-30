// Runebound Vanguard: everyone in, then down comes the mace.
export default {
  id: "magnet_slam",
  type: "spell",
  kind: "active",
  cls: "vanguard",
  only: "mace",
  shapes: ["area"], does: ["damage", "hits", "radius"], noRunes: ["force", "pull"],   // which runes work on it (engine/runes.js)
  name: "Magnet Slam",
  description: "Raise your mace and drag every mob around you in. Then bring it down on all of them.",
  level: 25,
  cost: 30,
  twinDelay: 30,
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#8b9199"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:redstone", "minecraft:iron_nugget"],
  stats: [{ icon: "damage", value: "3 hearts", caption: "damage" }, { icon: "reach", value: "8 blocks", caption: "pull" }, { icon: "area", value: "4 blocks", caption: "slam" }],
  tools: {
    mace: {
      text: "Pulls in every mob within 8 blocks. Half a second later, everything within 4 blocks of you takes 3 hearts and is knocked back.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, wide = ctx.area(8), r = ctx.area(4), sure = ctx.sure(), l = ctx.landLater();
        ctx.sound("beacon.activate", me, { volume: 0.7, pitch: 0.6 });
        ctx.sound("mob.irongolem.throw", me, { volume: 0.7, pitch: 0.6 });
        const tug = () => { for (const e of ctx.mobsNear(me, wide)) { const d = v.sub(me, e.location), far = Math.hypot(d.x, d.z); if (far > 1.6) ctx.push(e, v.scale(v.flat(d), Math.min(1.9, 0.2 + far * 0.19)), 0.18); } };
        tug(); ctx.later(5, tug);
        for (let t = 0; t < 10; t += 2) ctx.later(t + 1, () => { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + t * 0.1, d = wide * (1 - t / 11); ctx.streak(v.add(me, { x: Math.cos(a) * d, y: 0.6, z: Math.sin(a) * d }), v.add(me, { x: Math.cos(a) * d * 0.75, y: 0.7, z: Math.sin(a) * d * 0.75 }), k % 2 ? "steel" : "fire", { step: 0.35, size: 0.14 }); } });
        ctx.later(11, () => {
          ctx.slash("steel", "chop", 3);
          ctx.wave(v.up(me, 0.15), "steel", { radius: 0.5, count: 38, speed: r * 2.3, size: 0.22, life: 0.4 });
          ctx.debris(v.up(me, 0.1), "earth", { count: 22, speed: 5.5, size: 0.1 });
          ctx.sound("mace.heavy_smash_ground", me, { volume: 1 }); ctx.sound("random.explode", me, { volume: 0.4, pitch: 1.2 });
          ctx.shake(0.2, 0.25);
          let first;
          for (const e of ctx.mobsNear(me, r)) { sure.apply(e, { damage: 6, knock: 0.5, up: 0.25 }, v.sub(e.location, me), "steel"); first ??= e; }
          l.land(ctx.hitEntity(first) ?? { point: v.up(me, 0.5) }); l.done();
        });
        return l.promise;
      },
    },
  },
};
