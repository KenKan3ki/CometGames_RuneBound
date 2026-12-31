// Runebound Cleric, a big skill for any trigger (0.24.1: it used to go only on Hold). A column of light where you aim.
export default {
  id: "divine_light",
  type: "spell",
  kind: "active",
  cls: "cleric",
  only: "sceptre",
  shapes: ["area", "aid"], does: ["damage", "heal", "hits", "radius", "reach"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Divine Light",
  description: "A column of light falls where you aim. It heals your party a lot and burns mobs, undead most of all. Good on Hold right-click.",
  level: 8,
  cost: 45,
  icon: { art16: true, glyph: [], colors: ["#f0d060", "#fff8d0"] },
  recipe: ["minecraft:paper", "minecraft:gold_block", "minecraft:glowstone_dust", "minecraft:ghast_tear"],
  stats: [{ icon: "heal", value: "5 hearts", caption: "healing" }, { icon: "damage", value: "4 hearts", caption: "damage" }, { icon: "damage", value: "8 hearts", caption: "to undead" }, { icon: "area", value: "5 blocks", caption: "area" }, { icon: "reach", value: "24 blocks", caption: "reach" }],
  tools: {
    sceptre: {
      text: "Aim at a spot up to 24 blocks away. Players within 5 blocks of it heal 5 hearts and lose Poison, Wither and Weakness. Mobs there take 4 hearts (8 hearts for undead), and undead also burn for 4 seconds.",
      cast(ctx) {
        const { v } = ctx, r = ctx.area(5);
        const aim = ctx.fromImpact ? { point: ctx.center } : ctx.ray(ctx.reach(24));
        const at = aim.entity ? aim.entity.location : aim.point;
        for (let k = 0; k < 6; k++) ctx.later(k * 2, () => ctx.wave(v.up(at, 6 - k), "holy", { radius: 1.2, count: 20, speed: 0.2, size: 0.18, life: 0.5 }));
        ctx.later(12, () => {
          ctx.wave(v.up(at, 0.1), "holy", { radius: 0.5, count: 50, speed: r * 2, size: 0.2, life: 0.6 });
          ctx.rise(v.up(at, 0.1), "holy", { count: 40, radius: r, size: 0.14, life: 1.4 });
          ctx.sound("random.levelup", at, { volume: 1, pitch: 0.7 });
          ctx.sound("beacon.power", at, { volume: 1, pitch: 0.9 });
          for (const p of ctx.playersNear(at, r)) {
            ctx.heal(p, 10);
            for (const bad of ["poison", "wither", "weakness"]) { try { p.removeEffect(bad); } catch { /* none */ } }
          }
          for (const e of ctx.mobsNear(at, r)) {
            ctx.apply(e, { damage: 8, up: 0.2 }, v.sub(e.location, at), "holy");
            if (e.isValid && ctx.isUndead(e)) ctx.burn(e, 4);
          }
        });
        return { point: v.up(at, 0.5) };
      },
    },
  },
};
