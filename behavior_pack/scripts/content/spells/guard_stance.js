// Runebound Fighter: you hold your sword up and let hits slide off it.
export default {
  id: "guard_stance",
  type: "spell",
  kind: "hybrid",
  cls: "fighter",
  only: "sword",
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  name: "Guard Stance",
  description: "Raise your sword and let the hits slide off it for a moment.",
  level: 13,
  cost: 1,
  charge: 3,
  icon: { art16: true, glyph: [], colors: ["#8b9199", "#3a76d0"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:leather"],
  stats: [{ icon: "time", value: "3 sec", caption: "resistance" }],
  tools: {
    sword: {
      text: "You get Resistance II (40% less damage) for 3 seconds.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location, side = v.rotY(ctx.flatDir, 90);
        for (const t of ctx.targets(ctx.player)) ctx.effect(t, "resistance", 60, 1);
        const at = v.add(v.up(me, 1.3), v.scale(ctx.flatDir, 0.8));
        for (let k = -4; k <= 4; k++) ctx.glow(v.add(at, v.scale(side, k * 0.18)), k === 4 ? "gold" : "steel", { size: 0.2, life: 0.5 });   // the sword held across
        for (let t = 6; t < ctx.lasts(60); t += 12) ctx.later(t, () => ctx.wave(v.up(ctx.player.location, 1), "steel", { radius: 0.8, count: 12, speed: 0.1, size: 0.12, life: 0.35 }));
        ctx.sound("item.shield.block", me, { volume: 0.7, pitch: 1.4 });
        ctx.sound("random.anvil_land", me, { volume: 0.2, pitch: 1.9 });
        return { point: v.up(me, 1) };
      },
    },
  },
};
