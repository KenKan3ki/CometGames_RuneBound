// Runebound Rogue: a roll that gets you out of the way.
export default {
  id: "tumble",
  type: "spell",
  kind: "hybrid",
  cls: "rogue",
  only: "dagger",
  shapes: ["move"], does: ["reach", "lasts"],   // which runes work on it (engine/runes.js)
  name: "Tumble",
  description: "Roll the way you're moving. While you roll, hits barely hurt you. If you stand still, you roll forward.",
  level: 7,
  cost: 10,
  charge: 3,
  noSplit: true,
  icon: { art16: true, glyph: [], colors: ["#3f434b", "#8b9199"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:slime_ball"],
  stats: [{ icon: "reach", value: "4 blocks", caption: "reach" }, { icon: "time", value: "0.6 sec", caption: "resistance" }],
  tools: {
    dagger: {
      text: "You roll about 4 blocks and get Resistance III (60% less damage) for 0.6 seconds.",
      cast(ctx) {
        const { v } = ctx, dir = ctx.moving(), me = ctx.player.location;
        ctx.push(ctx.player, v.scale(dir, 1.9 * (ctx.mod.rangeMult ?? 1)), 0.12);
        ctx.effect(ctx.player, "resistance", 12, 2);
        ctx.sound("mob.goat.step", me, { volume: 0.8, pitch: 0.8 });
        ctx.sound("armor.equip_leather", me, { volume: 0.8, pitch: 1.3 });
        for (let k = 0; k < 7; k++) ctx.later(k + 1, () => {
          const at = ctx.player.location, a = k * 0.9;   // a wheel of dust that rolls along
          ctx.glow(v.add(at, { x: dir.x * Math.cos(a) * 0.6, y: 0.7 + Math.sin(a) * 0.6, z: dir.z * Math.cos(a) * 0.6 }), "steel", { size: 0.18, life: 0.35 });
          ctx.smoke(v.up(at, 0.1), "earth", { count: 2, speed: 0.6, size: 0.2, color: [0.55, 0.52, 0.5] });
        });
        return { point: v.up(me, 1) };
      },
    },
  },
};
