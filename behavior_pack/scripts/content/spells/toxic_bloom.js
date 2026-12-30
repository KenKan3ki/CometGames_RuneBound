// Runebound Rogue: the poison was only the seed.
const sick = (e) => { try { return !!e.getEffect("poison"); } catch { return false; } };
export default {
  id: "toxic_bloom",
  type: "spell",
  kind: "active",
  cls: "rogue",
  only: "dagger",
  shapes: ["area"], does: ["hits", "radius", "finisher"], noRunes: ["twin", "linger"],   // which runes work on it (engine/runes.js)
  subText: ["does half the damage", "uses up only half your combo points"],
  element: "poison",
  name: "Toxic Bloom",
  description: "A finisher: spend all your combo points, and the poison in every mob near you flowers at once.",
  level: 29,
  cost: 30,
  canCast: (ctx) => (ctx.regardless || (ctx.combo() && ctx.mobsNear(ctx.here, ctx.area(8)).some((e) => sick(e))) ? undefined : "~nothing is poisoned, or no points"),
  icon: { art16: true, glyph: [], colors: ["#55a036", "#b4e470"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:spider_eye", "minecraft:poisonous_potato"],
  stats: [{ icon: "damage", value: "1 heart", caption: "a point" }, { icon: "damage", value: "5 hearts", caption: "at most" }, { icon: "area", value: "8 blocks", caption: "area" }],
  tools: {
    dagger: {
      text: "Every poisoned mob within 8 blocks takes 1 heart for each combo point, 5 hearts at most. Poison them first, with Venom Slash or Poisoned Blade.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.area(8), mobs = ctx.mobsNear(me, r).filter(sick), n = mobs.length ? ctx.spendCombo() : 0, sure = ctx.sure();
        ctx.wave(v.up(me, 0.5), "poison", { radius: 0.5, count: 30, speed: r * 1.5, size: 0.17, life: 0.5 });
        ctx.sound("mob.slime.squish", me, { volume: 1, pitch: 0.6 });
        for (const e of mobs) {
          const at = v.up(e.location, 1);
          for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ctx.streak(at, v.add(at, { x: Math.cos(a) * 0.9, y: 0.25 + (k % 2) * 0.35, z: Math.sin(a) * 0.9 }), "poison", { step: 0.18, size: 0.22, life: 0.5 }); }   // petals
          ctx.burst(at, "poison", { count: 12 + n * 3, speed: 3.5, size: 0.16, gravity: -5 });
          ctx.sound("block.sweet_berry_bush.pick", at, { volume: 1, pitch: 0.7 });
          sure.apply(e, { damage: 2 * n, cause: "magic" }, v.sub(e.location, me), "poison");
        }
        ctx.jobXp(n);
        if (n) ctx.notify(`§2Toxic Bloom x${n}`, 30);
        return ctx.hitEntity(mobs[0]) ?? { point: v.up(me, 1) };
      },
    },
  },
};
