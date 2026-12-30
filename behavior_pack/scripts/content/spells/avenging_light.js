// Runebound Cleric: what burns them warms you.
export default {
  id: "avenging_light",
  type: "spell",
  kind: "active",
  cls: "cleric",
  only: "sceptre",
  shapes: ["aid"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Avenging Light",
  description: "For a while, your light doesn't stop at the mob it burns. It comes back, and goes to whoever of you needs it most.",
  level: 44,
  cost: 60,
  canCast: (ctx) => (ctx.pressed || !ctx.isOn("avenge") ? undefined : "~still shining"),
  icon: { art16: true, glyph: [], colors: ["#ffd64f", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:gold_ingot", "minecraft:glowstone_dust", "minecraft:redstone"],
  stats: [{ icon: "heal", value: "half", caption: "as healing" }, { icon: "area", value: "12 blocks", caption: "your party" }, { icon: "time", value: "12 sec", caption: "lasts" }],
  tools: {
    sceptre: {
      text: "For 12 seconds, half of the holy damage you deal heals you or the party member within 12 blocks who has the least of their health left. This healing gives no Faith.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, end = ctx.lasts(240);
        ctx.turnOn("avenge", end + 1);
        ctx.during("avenge", end, 6, (k) => {   // a small sun over you, a heart in its middle
          const c = v.up(p.location, 2.7), side = v.rotY(v.flat(p.getViewDirection()), 90);
          for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4 + k * 0.15; ctx.glow(v.add(v.up(c, Math.sin(a) * 0.42), v.scale(side, Math.cos(a) * 0.42)), "gold", { size: j % 2 ? 0.13 : 0.2, life: 0.4 }); }
          ctx.glow(c, "fire", { size: 0.26, life: 0.4, color: [1, 0.25, 0.25] });
        });
        ctx.wave(v.up(p.location, 0.3), "gold", { radius: 0.5, count: 38, speed: 6, size: 0.2, life: 0.5 }); ctx.rise(p.location, "holy", { count: 22, radius: 0.7, size: 0.16, life: 1 });
        ctx.sound("beacon.activate", p.location, { volume: 1, pitch: 1.3 }); ctx.sound("note.bell", p.location, { volume: 0.8, pitch: 1.2 });
        ctx.notify("§6Avenging Light: §7your holy damage heals", 40);
        return { point: v.up(p.location, 1) };
      },
    },
  },
};
