// Runebound Cleric: warm for some, burning for others.
export default {
  id: "cleansing_wave",
  type: "spell",
  kind: "hybrid",
  cls: "cleric",
  only: "sceptre",
  shapes: ["area", "aid"], does: ["damage", "hits", "heal", "radius"], noRunes: ["linger", "pull"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Cleansing Wave",
  description: "A wave of clean light rolls out from you. It's good for the people it touches, and bad for the mobs.",
  level: 31,
  cost: 40,
  charge: 5,
  icon: { art16: true, glyph: [], colors: ["#fffdf4", "#7ab8f5"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:gold_ingot", "minecraft:glass_bottle"],
  stats: [{ icon: "heal", value: "3 hearts", caption: "players" }, { icon: "damage", value: "3 hearts", caption: "mobs" }, { icon: "area", value: "10 blocks", caption: "area" }],
  tools: {
    sceptre: {
      text: "The wave goes 10 blocks out in half a second. You and party members it reaches heal 3 hearts, and mobs it reaches take 3 hearts.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.area(10), seen = new Set(), l = ctx.landLater();
        ctx.sound("beacon.activate", me, { volume: 1, pitch: 1.5 }); ctx.sound("mob.guardian.flop", me, { volume: 0.8, pitch: 0.6 });
        for (let h = 0; h < 3; h++) ctx.later(h, () => ctx.wave(v.up(me, 0.15 + h * 0.35), h === 1 ? "water" : "holy", { radius: 0.5, count: 44, speed: r * 2, size: 0.24, life: 0.5 }));
        for (let t = 0; t <= 10; t++) ctx.later(t, () => {
          const now = Math.max(1.5, r * t / 10);
          for (const p of t === 10 ? ctx.party(10) : ctx.playersNear(me, now)) if (!seen.has(p.id)) { seen.add(p.id); ctx.heal(p, 6); ctx.rise(p.location, "holy", { count: 12, radius: 0.5, size: 0.14, life: 0.9 }); }
          for (const e of ctx.mobsNear(me, now)) { if (seen.has(e.id)) continue; seen.add(e.id); ctx.apply(e, { damage: 6, knock: 0.35 }, v.sub(e.location, me), "holy"); ctx.burst(v.up(e.location, 1), "holy", { count: 8, speed: 3, size: 0.14 }); l.land(ctx.hitEntity(e)); }
          if (t === 10) { l.land({ point: v.up(me, 1) }); l.done(); }
        });
        return l.promise;
      },
    },
  },
};
