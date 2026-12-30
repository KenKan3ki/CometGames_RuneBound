// Runebound Rogue: they had you. Now they don't.
export default {
  id: "escape_artist",
  type: "spell",
  cls: "rogue",
  only: "dagger",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["move"], does: ["reach"],   // which runes work on it (engine/runes.js)
  name: "Escape Artist",
  description: "A puff of smoke, and you're gone. Nothing holds you or slows you any more. Made for armor, on Low health.",
  level: 27,
  cost: 20,
  noSplit: true,
  canCast: (ctx) => (ctx.inTrouble ? undefined : "~you're fine"),
  icon: { art16: true, glyph: [], colors: ["#8b9199", "#fffdf4"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:ender_pearl", "minecraft:gunpowder"],
  stats: [{ icon: "reach", value: "10 blocks", caption: "away" }, { icon: "time", value: "3 sec", caption: "blinded" }],
  tools: {
    dagger: {
      text: "Takes you up to 10 blocks away from what's after you and ends every bad effect on you. The mobs you leave behind are blinded for 3 seconds. Set off by a hit or a kill, it waits until you're under half health.",
      cast(ctx) {
        const { v } = ctx, blind = ctx.mobsNear(ctx.player.location, 5);
        ctx.cure(ctx.player);
        for (const e of blind) ctx.effect(e, "blindness", 60, 0);
        const gone = ctx.slipAway(Math.round(ctx.reach(10)), ctx.threat(16));
        if (!gone && ctx.pressed) ctx.warn("§7No room to get away");
        const from = gone?.from ?? ctx.player.location;
        ctx.smoke(v.up(from, 0.8), "steel", { count: 26, speed: 2.2, size: 0.42, radius: 0.9, life: 1.2, color: [0.92, 0.92, 0.95] });
        for (const s of [-0.3, 0.3]) ctx.debris(v.add(v.up(from, 1), { x: s, y: 0, z: 0 }), "steel", { count: 5, speed: 3, size: 0.11 });   // the broken cuffs
        ctx.sound("random.fizz", from, { volume: 1, pitch: 0.9 });
        ctx.sound("random.pop", from, { volume: 1, pitch: 0.7 });
        if (gone) ctx.later(1, () => ctx.smoke(v.up(gone.to, 0.3), "steel", { count: 8, speed: 1, size: 0.25, radius: 0.4, color: [0.92, 0.92, 0.95] }));
        return { point: v.up(gone?.to ?? from, 1) };
      },
    },
  },
};
