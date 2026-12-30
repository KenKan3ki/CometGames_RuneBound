// Runebound Rogue: a handful of sand for whoever hits you.
export default {
  id: "sand_in_eyes",
  type: "spell",
  cls: "rogue",
  only: "dagger",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["strike"], does: ["hits", "reach"],   // which runes work on it (engine/runes.js)
  name: "Sand in the Eyes",
  description: "Throw sand in the eyes of the mob that hit you. It stumbles about, slow and weak. Made for armor, on Get hurt.",
  level: 8,
  cost: 15,
  canCast: (ctx) => (ctx.trigger !== "hurt" || ctx.event?.by?.isValid ? undefined : "~nothing hit you: a fall, fire..."),
  icon: { art16: true, glyph: [], colors: ["#e6a817", "#f3e4bd"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:sand", "minecraft:flint"],
  stats: [{ icon: "time", value: "3 sec", caption: "blinded" }, { icon: "reach", value: "4 blocks", caption: "reach" }],
  tools: {
    dagger: {
      text: "The mob gets Blindness, Weakness II and Slowness III for 3 seconds. On a weapon, it's the mob in front of you, up to 4 blocks away.",
      cast(ctx) {
        const { v } = ctx, e = ctx.attacker(ctx.reach(4));
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const from = v.up(ctx.player.location, 1.2), to = v.up(e.location, ctx.headOf(e) - 0.4), sand = [0.9, 0.8, 0.52];
        for (let k = 1; k <= 5; k++) ctx.later(k, () => ctx.burst(v.add(from, v.scale(v.sub(to, from), k / 5)), "earth", { count: 8, speed: 1 + k * 0.3, size: 0.09, life: 0.5, color: sand, gravity: -5 }));
        ctx.sound("dig.sand", from, { volume: 1, pitch: 1.3 });
        ctx.apply(e, { knock: 0.25, effects: [["blindness", 60, 0], ["weakness", 60, 1], ["slowness", 60, 2]] }, v.sub(e.location, ctx.player.location), "steel");
        for (let t = 8; t < ctx.lasts(60); t += 10) ctx.later(t, () => { if (e.isValid) ctx.burst(v.up(e.location, ctx.headOf(e) - 0.4), "earth", { count: 3, speed: 0.6, size: 0.08, life: 0.5, color: sand, gravity: -4 }); });
        return ctx.hitEntity(e);
      },
    },
  },
};
