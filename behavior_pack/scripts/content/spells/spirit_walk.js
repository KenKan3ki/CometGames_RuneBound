// Runebound Necromancer: leave the body, take a walk.
export default {
  id: "spirit_walk",
  type: "spell",
  kind: "hybrid",
  cls: "necromancer",
  only: "scythe",
  shapes: ["aid", "move"], does: ["lasts"], noRunes: ["twin"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Spirit Walk",
  description: "For a moment you're only a soul. Nobody sees you and nothing touches you, but you can't touch anything either.",
  level: 33,
  cost: 4,
  charge: 5,
  canCast: (ctx) => (ctx.pressed || !ctx.running("spirit_walk") ? undefined : "~already out of your body"),
  icon: { art16: true, glyph: [], colors: ["#8df0ee", "#7c7f8a"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:soul_sand", "minecraft:ender_pearl"],
  stats: [{ icon: "heal", value: "no damage", caption: "at all" }, { icon: "time", value: "3 sec", caption: "lasts" }],
  tools: {
    scythe: {
      text: "For 3 seconds you're invisible, have Speed III, and take no damage. Your own hits do nothing in that time.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, end = ctx.lasts(60), body = { ...p.location }, side = v.rotY(ctx.flatDir, 90), teal = [0.5, 0.94, 0.93];
        for (const [id, n] of [["invisibility", 0], ["speed", 2], ["resistance", 4], ["weakness", 255]]) { try { p.addEffect(id, end, { amplifier: n, showParticles: false }); } catch { /* left */ } }
        ctx.during("spirit_walk", end, 3, () => { ctx.glow(v.up(p.location, 0.9), "shadow", { size: 0.3, life: 0.6, color: teal }); ctx.glow(v.up(p.location, 0.2), "shadow", { size: 0.18, life: 0.7, color: teal }); });
        for (let t = 0; t < end; t += 6) ctx.later(t + 1, () => { for (const [x, y] of [[0, 1.7], [0, 1.3], [0, 0.9], [-0.35, 1.25], [0.35, 1.25], [-0.15, 0.4], [0.15, 0.4]]) ctx.glow(v.add(v.up(body, y), v.scale(side, x)), "shadow", { size: 0.32, life: 0.45, color: [0.45, 0.5, 0.55] }); });   // the shape you left behind
        ctx.sound("mob.phantom.swoop", body, { volume: 1, pitch: 0.6 }); ctx.sound("particle.soul_escape", body, { volume: 1, pitch: 0.7 });
        ctx.later(end + 1, () => { if (!p.isValid) return; ctx.burst(v.up(p.location, 1), "shadow", { count: 18, speed: 3, size: 0.18, color: teal }); ctx.sound("mob.zombie.unfect", p.location, { volume: 0.4, pitch: 1.6 }); });
        return { point: v.up(body, 1) };
      },
    },
  },
};
