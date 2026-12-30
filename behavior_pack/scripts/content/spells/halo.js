// Runebound Cleric: they shouldn't have looked.
export default {
  id: "halo",
  type: "spell",
  cls: "cleric",
  only: "sceptre",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid", "area"], does: ["hits", "heal", "radius", "lasts"], noRunes: ["linger", "pull", "force"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Halo",
  description: "A hard hit lights a ring over your head. Half of what it took comes back to you, and mobs that look at it can't see. Made for armor, on Get hurt.",
  level: 35,
  cost: 40,
  canCast: (ctx) => ((ctx.lastBlow()?.damage ?? 0) >= 6 ? undefined : ctx.pressed ? "Only right after a hit of 3 hearts or more" : "~not a hard hit"),
  icon: { art16: true, glyph: [], colors: ["#ffd64f", "#fffdf4"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:gold_ingot", "minecraft:gold_nugget", "minecraft:glowstone_dust"],
  stats: [{ icon: "heal", value: "half", caption: "of the hit" }, { icon: "time", value: "3 sec", caption: "dazzled" }, { icon: "area", value: "6 blocks", caption: "area" }],
  tools: {
    sceptre: {
      text: "Needs a hit on you of 3 hearts or more, within the last 3 seconds. It heals half of that hit, and mobs within 6 blocks are dazzled for 3 seconds: Blindness and Slowness III.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, me = p.location, r = ctx.area(6);
        ctx.heal(p, Math.min(20, (ctx.lastBlow()?.damage ?? 6) / 2));
        for (let t = 0; t < 40; t += 4) ctx.later(t + 1, () => { const c = v.up(p.location, 2.35); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; ctx.glow(v.add(c, { x: Math.cos(a) * 0.45, y: 0, z: Math.sin(a) * 0.45 }), k % 3 ? "gold" : "holy", { size: 0.16, life: 0.3 }); } });   // the halo
        ctx.burst(v.up(me, 2.3), "holy", { count: 30, speed: 7, size: 0.2, life: 0.4 });
        ctx.sound("beacon.activate", me, { volume: 1, pitch: 1.8 }); ctx.sound("note.chime", me, { volume: 1, pitch: 1.8 });
        let first;
        for (const e of ctx.mobsNear(me, r)) { first ??= e; ctx.apply(e, { effects: [["blindness", 60, 0], ["slowness", 60, 2]] }, v.sub(e.location, me), "holy"); ctx.glow(v.up(e.location, ctx.headOf(e)), "holy", { size: 0.5, life: 0.5 }); }
        return ctx.hitEntity(first) ?? { point: v.up(me, 1) };
      },
    },
  },
};
