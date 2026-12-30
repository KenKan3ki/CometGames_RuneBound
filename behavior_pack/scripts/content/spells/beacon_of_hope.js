// Runebound Cleric: a light to come back to.
export default {
  id: "beacon_of_hope",
  type: "spell",
  kind: "active",
  cls: "cleric",
  only: "sceptre",
  shapes: ["area", "aid"], does: ["heal", "radius", "lasts"], noRunes: ["linger"],   // which runes work on it (engine/runes.js)
  sub: { lastMult: 1 },   // it already heals half as much
  element: "holy",
  name: "Beacon of Hope",
  description: "Plant a crook with a small sun in its lantern. As long as it shines, your party near it heals.",
  level: 25,
  cost: 40,
  icon: { art16: true, glyph: [], colors: ["#f5b942", "#94612f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch6)
  recipe: ["minecraft:paper", "minecraft:lantern", "minecraft:stick", "minecraft:glowstone_dust"],
  stats: [{ icon: "heal", value: "0.5 heart", caption: "each time" }, { icon: "time", value: "15 sec", caption: "lasts" }, { icon: "area", value: "8 blocks", caption: "area" }],
  tools: {
    sceptre: {
      text: "Stands where you are for 15 seconds. Every 2 seconds, your party within 8 blocks of it heals half a heart. Using it again moves the beacon and adds its time.",
      cast(ctx) {
        const { v } = ctx, at = ctx.groundAt(v.add(ctx.here, v.scale(ctx.flatDir, 1.1))), r = ctx.area(8), ticks = ctx.lasts(300);
        ctx.plant("beacon", "beacon_of_hope", at, ctx.running("beacon") + ticks, { dir: ctx.flatDir });
        ctx.sound("beacon.activate", at, { volume: 0.9, pitch: 1.3 }); ctx.rise(at, "gold", { count: 24, radius: 0.7, size: 0.16, life: 1 });
        ctx.during("beacon", ticks, 40, () => {
          const sun = v.up(at, 1.7);
          ctx.wave(sun, "holy", { radius: 0.3, count: 34, speed: r * 1.4, size: 0.16, life: 0.6 }); ctx.sound("note.chime", at, { volume: 0.5, pitch: 1.4 });
          for (const f of ctx.playersNear(at, r)) { ctx.heal(f, 1); ctx.streak(sun, v.up(f.location, 1), "gold", { step: 0.6, size: 0.1 }); ctx.rise(f.location, "holy", { count: 6, radius: 0.4, size: 0.11, life: 0.7 }); }
        });
        return { point: v.up(at, 1) };
      },
    },
  },
};
