// Runebound Vanguard: a hit that steadies your party.
export default {
  id: "rallying_blow",
  type: "spell",
  kind: "strike",
  cls: "vanguard",
  only: "mace",
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  name: "Rallying Blow",
  description: "Your hit gives you and your party the heart to stand firm.",
  level: 14,
  charge: 6,
  icon: { art16: true, glyph: [], colors: ["#c0392b", "#f0c040"] },   // art_scripts/scroll_redesign/pictures
  recipe: ["minecraft:paper", "minecraft:iron_nugget", "minecraft:red_dye"],
  stats: [{ icon: "time", value: "4 sec", caption: "resistance" }, { icon: "area", value: "8 blocks", caption: "your party" }],
  tools: {
    mace: {
      text: "You and your party within 8 blocks get Resistance I for 4 seconds.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location;
        for (const p of ctx.playersNear(me, 8)) {
          ctx.effect(p, "resistance", 80, 0);
          ctx.rise(p.location, "gold", { count: 10, radius: 0.5, size: 0.13, life: 0.7 });
        }
        ctx.wave(v.up(me, 0.3), "gold", { radius: 0.5, count: 30, speed: 8, size: 0.16, life: 0.5 });
        ctx.sound("item.shield.block", me, { volume: 0.8, pitch: 0.9 });
        ctx.sound("horn.call.0", me, { volume: 0.25, pitch: 1.3 });
        return { point: v.up(me, 1) };
      },
    },
  },
};
