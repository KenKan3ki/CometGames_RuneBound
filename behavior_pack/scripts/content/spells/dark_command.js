// Runebound Necromancer: your risen go where you point.
export default {
  id: "dark_command",
  type: "spell",
  kind: "active",
  cls: "necromancer",
  only: "scythe",
  shapes: ["summon", "strike"], does: ["reach", "target"], noRunes: ["opener"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Dark Command",
  description: "Point at a mob, and all your risen run at it.",
  level: 15,
  cost: 1,
  canCast: (ctx) => (ctx.risen().length ? undefined : "You have no risen"),
  icon: { art16: true, glyph: [], colors: ["#7d50d0", "#d8d0b0"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:bone", "minecraft:stick"],
  stats: [{ icon: "reach", value: "24 blocks", caption: "reach" }, { icon: "time", value: "5 sec", caption: "faster" }, { icon: "damage", value: "+25%", caption: "from risen" }],
  tools: {
    scythe: {
      text: "Your risen attack the mob you look at, up to 24 blocks away. They get Speed II for 5 seconds and deal 25% more damage to it in that time. It works in every mode.",
      cast(ctx) {
        const { v, player } = ctx, target = ctx.foe(ctx.reach(24), 0.9);
        if (!target) { ctx.warn("§eLook at a mob to send your risen at it", 40); return undefined; }
        ctx.sendAt(target);
        ctx.signalPets(target, ctx.lasts(100));
        for (const m of ctx.risen()) { ctx.effect(m.entity, "speed", 100, 1); ctx.rise(m.entity.location, "shadow", { count: 8, radius: 0.4, size: 0.14, life: 0.6 }); }
        for (let k = 0; k < 3; k++) ctx.later(k * 3, () => { if (target.isValid) ctx.wave(v.up(target.location, 2.3), "void", { radius: 0.7 - k * 0.2, count: 12, speed: 0.05, size: 0.15, life: 0.4 }); });
        for (const r of ctx.mod.runes ?? []) r.onHit?.(ctx, target, 0, ctx.dir);
        ctx.sound("mob.zombie.say", player.location, { volume: 0.8, pitch: 0.6 });
        ctx.sound("note.didgeridoo", player.location, { volume: 0.7, pitch: 0.6 });
        return ctx.hitEntity(target);
      },
    },
  },
};
