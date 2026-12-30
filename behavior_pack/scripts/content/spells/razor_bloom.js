// Runebound Rogue: a flower made of knives.
export default {
  id: "razor_bloom",
  type: "spell",
  kind: "active",
  cls: "rogue",
  only: "dagger",
  shapes: ["area"], does: ["damage", "hits", "radius", "lasts"], noRunes: ["twin", "linger"],   // Twin would cost more than the whole bar; which runes work on it (engine/runes.js)
  name: "Razor Bloom",
  description: "Spin with both hands full of blades. You can walk while you do it.",
  level: 38,
  cost: 40,
  canCast: (ctx) => (ctx.pressed || !ctx.running("razor_bloom") ? undefined : "~still open"),
  icon: { art16: true, glyph: [], colors: ["#c4cbd2", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:iron_nugget", "minecraft:poppy"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "each cut" }, { icon: "damage", value: "4", caption: "cuts" }, { icon: "time", value: "2 sec", caption: "lasts" }, { icon: "area", value: "3 blocks", caption: "area" }],
  tools: {
    dagger: {
      text: "For 2 seconds, mobs within 3 blocks of you take 2 hearts, 4 times in all.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, r = ctx.area(3), hit = ctx.ticking(), first = ctx.mobsNear(ctx.here, r)[0];
        ctx.during("razor_bloom", ctx.lasts(40), 10, (k) => {
          const me = p.location;
          for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4 + k * 0.39; ctx.streak(v.add(me, { x: Math.cos(a) * 0.5, y: 0.9, z: Math.sin(a) * 0.5 }), v.add(me, { x: Math.cos(a + 0.35) * r * 0.95, y: 1.15, z: Math.sin(a + 0.35) * r * 0.95 }), j % 2 ? "steel" : "fire", { step: 0.3, size: 0.2, life: 0.28, ...(j % 2 ? {} : { color: [0.85, 0.12, 0.15] }) }); }   // eight petals
          ctx.sound("item.spear.attack_miss", me, { volume: 0.8, pitch: 1.5 + (k % 2) * 0.2 });
          for (const e of ctx.mobsNear(me, r)) { hit.apply(e, { damage: 4 }, v.sub(e.location, me), "steel"); ctx.burst(v.up(e.location, 1), "steel", { count: 6, speed: 3, size: 0.12 }); }
        });
        return ctx.hitEntity(first) ?? { point: v.up(p.location, 1) };
      },
    },
  },
};
