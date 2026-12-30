// Runebound Vanguard: hearts of armor for you and the players beside you.
export default {
  id: "shield_wall",
  type: "spell",
  kind: "hybrid",
  cls: "vanguard",
  only: "mace",
  shapes: ["aid"], does: ["lasts", "radius"],   // which runes work on it (engine/runes.js)
  name: "Shield Wall",
  description: "Raise your shield. You get extra hearts and take less damage, and party members near you get extra hearts too.",
  level: 2,
  cost: 20,
  charge: 4,
  icon: { art16: true, glyph: [], colors: ["#2f5a9e", "#f0c040"] },
  recipe: ["minecraft:paper", "minecraft:shield"],
  stats: [{ icon: "heal", value: "4 hearts", caption: "shield" }, { icon: "heal", value: "2 hearts", caption: "allies" }, { icon: "time", value: "12 sec", caption: "lasts" }, { icon: "time", value: "6 sec", caption: "resistance" }, { icon: "area", value: "6 blocks", caption: "area" }],
  tools: {
    mace: {
      text: "You get 4 extra hearts (Absorption II) for 12 seconds and Resistance I for 6 seconds. Players within 6 blocks get 2 extra hearts (Absorption I) for 12 seconds.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location;
        ctx.effect(ctx.player, "absorption", 240, 1);
        ctx.effect(ctx.player, "resistance", 120, 0);
        for (const p of ctx.playersNear(me, ctx.area(6))) if (p.id !== ctx.player.id) ctx.effect(p, "absorption", 240, 0);
        ctx.sound("item.shield.block", me, { volume: 1, pitch: 0.8 });
        ctx.sound("random.anvil_use", me, { volume: 0.4, pitch: 1.6 });
        for (let k = 0; k < 3; k++) ctx.later(k * 3, () => ctx.wave(v.up(me, 0.3 + k * 0.6), "gold", { radius: 1.1, count: 22, speed: 0.6, size: 0.13, life: 0.5 }));
        return { point: v.up(me, 1) };
      },
    },
  },
};
