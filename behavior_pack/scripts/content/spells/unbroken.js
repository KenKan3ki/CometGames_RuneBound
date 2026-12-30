// Runebound Fighter: not today.
export default {
  id: "unbroken",
  type: "spell",
  cls: "fighter",
  only: "sword",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["lasts"], noRunes: ["twin"],   // which runes work on it (engine/runes.js)
  name: "Unbroken",
  description: "You should have fallen by now, and you know it, and you don't. Made for armor, on Low health.",
  level: 47,
  cost: 3,
  canCast: (ctx) => (!ctx.inTrouble ? "~you're fine" : ctx.pressed || !ctx.running("unbroken") ? undefined : "~still standing"),
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#8b9199"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:iron_ingot", "minecraft:totem_of_undying"],
  stats: [{ icon: "heal", value: "no damage", caption: "when low" }, { icon: "time", value: "5 sec", caption: "lasts" }],
  tools: {
    sword: {
      text: "For 5 seconds, nothing can hurt you while you have 4 hearts or less, and above that you take 40% less damage. Set off by a hit or a kill, it waits until you're under half health.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, end = ctx.lasts(100), red = [0.95, 0.12, 0.15];
        const hold = () => { try { p.addEffect("resistance", 6, { amplifier: ctx.healthOf().have <= 8 ? 4 : 1, showParticles: false }); } catch { /* left */ } };
        hold();
        ctx.during("unbroken", end, 2, (k) => {
          hold();
          if (k % 4) return;
          const c = v.up(p.location, 2.5), side = v.rotY(v.flat(p.getViewDirection()), 90), big = k % 8 ? 1 : 1.25;   // a heart over you that keeps beating
          for (const [x, y] of [[0, -0.32], [-0.14, -0.16], [0.14, -0.16], [-0.28, 0.02], [0.28, 0.02], [-0.16, 0.16], [0.16, 0.16], [0, 0.04]]) ctx.glow(v.add(v.up(c, y * big), v.scale(side, x * big)), "fire", { size: 0.17 * big, life: 0.45, color: red });
          if (k % 10 === 0) ctx.sound("mob.warden.heartbeat", p.location, { volume: 1, pitch: 1 });
        });
        ctx.wave(v.up(p.location, 1), "steel", { radius: 0.4, count: 30, speed: 5, size: 0.2, life: 0.45 }); ctx.burst(v.up(p.location, 1.1), "steel", { count: 18, speed: 4, size: 0.16 });
        ctx.sound("random.totem", p.location, { volume: 0.5, pitch: 1.3 }); ctx.sound("random.anvil_land", p.location, { volume: 0.5, pitch: 0.7 });
        ctx.notify("§cUnbroken: §7you can't fall", 40);
        return { point: v.up(p.location, 1) };
      },
    },
  },
};
