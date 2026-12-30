// Runebound Mage: out of there, before it's too late.
export default {
  id: "phase_step",
  type: "spell",
  cls: "mage",
  only: "wand",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["move"], does: ["reach", "lasts"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Phase Step",
  description: "You blink out of reach of whatever is hurting you, and nothing can see you for a moment. Made for armor, on Low health.",
  level: 25,
  cost: 15,
  canCast: (ctx) => (ctx.inTrouble ? undefined : "~you're fine"),
  icon: { art16: true, glyph: [], colors: ["#7d50d0", "#ccacff"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:ender_pearl", "minecraft:feather"],
  stats: [{ icon: "reach", value: "8 blocks", caption: "away" }, { icon: "time", value: "2 sec", caption: "invisible" }],
  tools: {
    wand: {
      text: "Takes you up to 8 blocks away from the mob that hurt you, or from the nearest one, and makes you invisible for 2 seconds. Set off by a hit or a kill, it waits until you're under half health.",
      cast(ctx) {
        const { v } = ctx, gone = ctx.slipAway(Math.round(ctx.reach(8)), ctx.threat(16));
        if (!gone && ctx.pressed) ctx.warn("§7No room to step away");
        const from = gone?.from ?? ctx.player.location;
        ctx.effect(ctx.player, "invisibility", 40, 0);
        for (let k = 0; k < 3; k++) ctx.glow(v.up(from, 0.3 + k * 0.6), "arcane", { size: 0.4, life: 0.8 - k * 0.15 });   // what's left of you
        ctx.burst(v.up(from, 1), "arcane", { count: 22, speed: 3, size: 0.15 });
        if (gone) ctx.later(1, () => { ctx.swirl(gone.to, "arcane", { radius: 0.7, count: 18, speed: 2.4, size: 0.14, life: 0.6 }); ctx.sound("beacon.power", gone.to, { volume: 0.5, pitch: 1.8 }); });
        ctx.sound("mob.endermen.portal", from, { volume: 0.8, pitch: 1.3 });
        return { point: v.up(gone?.to ?? from, 1) };
      },
    },
  },
};
