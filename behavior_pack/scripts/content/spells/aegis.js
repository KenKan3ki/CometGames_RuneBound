// Runebound Cleric: a shield of light on you and the players near you.
export default {
  id: "aegis",
  type: "spell",
  kind: "hybrid",
  cls: "cleric",
  only: "sceptre",
  shapes: ["aid"], does: ["lasts", "radius"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Aegis",
  description: "A shield of light for you and your party near you: extra hearts and less damage for a short time.",
  level: 4,
  cost: 25,
  charge: 4,
  icon: { art16: true, glyph: [], colors: ["#f0c040", "#ebe0c6"] },
  recipe: ["minecraft:paper", "minecraft:gold_ingot", "minecraft:shield"],
  stats: [{ icon: "heal", value: "4 hearts", caption: "shield" }, { icon: "time", value: "15 sec", caption: "lasts" }, { icon: "area", value: "6 blocks", caption: "area" }, { icon: "time", value: "4 sec", caption: "resistance" }],
  tools: {
    sceptre: {
      text: "You and your party within 6 blocks get 4 extra hearts (Absorption II) for 15 seconds and Resistance I for 4 seconds. Each shield fills your Faith.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here;
        for (const p of ctx.playersNear(me, ctx.area(6))) {
          ctx.shield(p, 2, 15);
          ctx.effect(p, "resistance", 80, 0);
          for (let k = 0; k < 3; k++) ctx.later(k * 3, () => p.isValid && ctx.wave(v.up(p.location, 0.3 + k * 0.6), "holy", { radius: 0.9, count: 18, speed: 0.4, size: 0.12, life: 0.5 }));
        }
        ctx.sound("beacon.power", me, { volume: 0.8, pitch: 1.5 });
        ctx.sound("item.shield.block", me, { volume: 0.6, pitch: 1.2 });
        return { point: v.up(me, 1) };
      },
    },
  },
};
