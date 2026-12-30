// Runebound Cleric: a holy zone on the ground. It heals players standing in it and burns mobs, undead most.
export default {
  id: "sanctuary",
  type: "spell",
  kind: "active",
  cls: "cleric",
  only: "sceptre",
  shapes: ["area", "aid"], does: ["damage", "heal", "hits", "radius", "lasts", "reach"], noRunes: ["linger"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Sanctuary",
  description: "Bless a spot on the ground for 8 seconds. It heals your party in it and hurts mobs in it.",
  level: 6,
  cost: 30,
  icon: { art16: true, glyph: [], colors: ["#f0d060", "#fff8d0"] },
  recipe: ["minecraft:paper", "minecraft:gold_ingot", "minecraft:glowstone_dust"],
  stats: [{ icon: "heal", value: "0.5 heart", caption: "a second" }, { icon: "damage", value: "1 heart", caption: "a second" }, { icon: "time", value: "8 sec", caption: "lasts" }, { icon: "area", value: "4 blocks", caption: "area" }, { icon: "reach", value: "20 blocks", caption: "reach" }],
  tools: {
    sceptre: {
      text: "Aim at a spot up to 20 blocks away. For 8 seconds, every second, your party within 4 blocks of it heals half a heart and mobs there take 1 heart. Undead take 2 hearts and are slowed.",
      cast(ctx) {
        const { v } = ctx;
        const aim = ctx.fromImpact ? { point: ctx.center } : ctx.ray(ctx.reach(20));
        const at = aim.entity ? aim.entity.location : aim.point;
        ctx.sound("beacon.activate", at, { volume: 0.8, pitch: 1.4 });
        ctx.zone(at, {
          element: "holy", radius: 4, seconds: 8, every: 20,
          hits: { damage: 2 },
          allies: (sub, p) => { sub.heal(p, 1); },
          onPulse: (sub, c, mobs) => {
            sub.rise(v.up(c, 0.1), "holy", { count: 14, radius: sub.area(3.5), size: 0.1, life: 1 });
            for (const e of mobs) if (sub.isUndead(e)) sub.effect(e, "slowness", 30, 1);
          },
        });
        return { point: v.up(at, 0.5) };
      },
    },
  },
};
