// Runebound Mage: ice that covers you when you're hit and chills whoever did it.
export default {
  id: "frost_armor",
  type: "spell",
  cls: "mage",
  only: "wand",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  element: "frost",
  name: "Frost Armor",
  description: "Ice covers you and softens the next hits, and the mob that hit you is chilled and slowed. Made for armor, on Get hurt.",
  level: 8,
  cost: 12,
  icon: { art16: true, glyph: [], colors: ["#3a76d0", "#eef1f3"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:snowball", "minecraft:leather"],
  stats: [{ icon: "time", value: "4 sec", caption: "resistance" }, { icon: "time", value: "3 sec", caption: "slowed" }],
  tools: {
    wand: {
      text: "You get Resistance I for 4 seconds. Whatever hit you gets Slowness II for 3 seconds and is chilled, so fire melts it for extra damage. On a weapon, it chills the mob in front of you.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location, e = ctx.attacker(4);
        ctx.effect(ctx.player, "resistance", 80, 0);
        for (let k = 0; k < 4; k++) ctx.later(k * 2, () => ctx.wave(v.up(ctx.player.location, 0.2 + k * 0.5), "frost", { radius: 0.7, count: 16, speed: 0.3, size: 0.15, life: 0.6 }));
        ctx.shard(v.up(me, 1), "frost", { count: 12, speed: 3, size: 0.1 });
        ctx.sound("random.glass", me, { volume: 0.6, pitch: 1.5 });
        if (e) {
          ctx.streak(v.up(me, 1), v.up(e.location, 1), "frost", { step: 0.35, size: 0.13 });
          ctx.apply(e, { slow: [60, 1] }, v.sub(e.location, me), "frost");
        }
        return ctx.hitEntity(e) ?? { point: v.up(me, 1) };
      },
    },
  },
};
