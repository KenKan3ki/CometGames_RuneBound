// Runebound Barbarian: paid in advance.
export default {
  id: "blood_oath",
  type: "spell",
  kind: "active",
  cls: "barbarian",
  only: "axe",
  shapes: ["aid"], does: ["lasts"], noRunes: ["blood_price"],   // which runes work on it (engine/runes.js)
  name: "Blood Oath",
  description: "Cut your palm and swear on it. Your blood runs, and everything you do hits much harder. It never takes your last heart.",
  level: 44,
  cost: 45,
  canCast: (ctx) => (ctx.pressed || !ctx.isOn("bloodOath") ? undefined : "~still sworn"),
  icon: { art16: true, glyph: [], colors: ["#8e1a1a", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:redstone", "minecraft:redstone", "minecraft:iron_nugget"],
  stats: [{ icon: "damage", value: "+50%", caption: "damage" }, { icon: "damage", value: "0.5 heart", caption: "you lose" }, { icon: "time", value: "10 sec", caption: "lasts" }],
  tools: {
    axe: {
      text: "For 10 seconds, your swings and your skills deal 50% more damage, and you lose half a heart a second. At 1 heart you stop losing any, and the oath goes on.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, end = ctx.lasts(200), red = [0.75, 0.04, 0.06];
        ctx.turnOn("bloodOath", end + 1);
        ctx.onSwing("blood_oath", end, (mob, damage) => { ctx.addTo(mob, damage * 0.5); ctx.burst(v.up(mob.location, 1), "fire", { count: 8, speed: 3.5, size: 0.15, color: red }); });
        ctx.during("blood_oath", end, 5, (k) => {
          const hand = v.add(v.up(p.location, 0.9), v.scale(v.rotY(v.flat(p.getViewDirection()), k % 2 ? 90 : -90), 0.45));
          ctx.burst(hand, "fire", { count: 3, speed: 0.6, size: 0.12, life: 0.6, gravity: -9, color: red });   // it drips from your fists
          if (k % 4 === 0 && k && ctx.healthOf().have > 2.01) { ctx.payHealth(1); ctx.sound("mob.warden.heartbeat", p.location, { volume: 0.7, pitch: 1.2 }); }
        });
        ctx.wave(v.up(p.location, 0.2), "fire", { radius: 0.5, count: 34, speed: 5, size: 0.22, life: 0.5, color: red }); ctx.rise(p.location, "fire", { count: 18, radius: 0.6, size: 0.17, life: 0.9, color: red });
        ctx.sound("mob.ravager.bite", p.location, { volume: 0.7, pitch: 0.7 }); ctx.sound("mob.ravager.roar", p.location, { volume: 0.6, pitch: 0.7 });
        ctx.notify("§4Blood Oath: §7+50% damage", 40);
        return { point: v.up(p.location, 1) };
      },
    },
  },
};
