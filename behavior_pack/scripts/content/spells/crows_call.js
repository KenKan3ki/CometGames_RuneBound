// Runebound Necromancer: a hit that calls your risen.
export default {
  id: "crows_call",
  type: "spell",
  kind: "strike",
  cls: "necromancer",
  only: "scythe",
  shapes: ["summon", "strike"], does: ["target"], noRunes: ["quicken"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Crow's Call",
  description: "A crow lands on the mob you hit, and the dead know where to go.",
  level: 9,
  charge: 5,
  canCast: (ctx) => (ctx.risen().length ? undefined : "You have no risen"),
  icon: { art16: true, glyph: [], colors: ["#2b2438", "#8a7aa8"] },   // art_scripts/scroll_redesign/pictures
  recipe: ["minecraft:paper", "minecraft:feather", "minecraft:rotten_flesh"],
  stats: [{ icon: "time", value: "5 sec", caption: "marked" }, { icon: "damage", value: "+25%", caption: "from risen" }],
  tools: {
    scythe: {
      text: "All your risen go for the mob you hit. For 5 seconds they deal 25% more damage to it. It works in every mode.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(4), 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        ctx.sendAt(e);
        ctx.signalPets(e, 100);
        for (let k = 0; k < 4; k++) ctx.later(k * 2, () => { if (e.isValid) ctx.smoke(v.up(e.location, 3 - k * 0.4), "shadow", { count: 4, speed: 0.6, size: 0.2, radius: 0.3 }); });
        for (const r of ctx.mod.runes ?? []) r.onHit?.(ctx, e, 0, ctx.dir);
        ctx.sound("mob.parrot.idle", e.location, { volume: 0.9, pitch: 0.4 });
        ctx.sound("mob.phantom.flap", e.location, { volume: 0.7, pitch: 1.2 });
        return ctx.hitEntity(e);
      },
    },
  },
};
