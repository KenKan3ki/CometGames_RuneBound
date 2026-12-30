// Runebound Rogue: it can't turn its back to all of you, only to you.
export default {
  id: "marked_for_death",
  type: "spell",
  kind: "active",
  cls: "rogue",
  only: "dagger",
  shapes: ["strike"], does: ["lasts", "reach"], noRunes: ["twin"],   // which runes work on it (engine/runes.js)
  name: "Marked for Death",
  description: "Pick your mark. From now on it never sees you coming, wherever you stand.",
  level: 31,
  cost: 20,
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#2b1d3f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:redstone", "minecraft:ender_pearl"],
  stats: [{ icon: "time", value: "10 sec", caption: "marked" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    dagger: {
      text: "For 10 seconds, all your hits on the mob you look at count as backstabs, from any side, and skills that need its back work on it from the front. Up to 16 blocks away.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(16), 0.85), end = ctx.lasts(200);
        if (!e) { ctx.warn("§7Look at a mob to mark it"); return undefined; }
        ctx.markBack(e, end);
        ctx.apply(e, {}, ctx.flatDir, "steel");
        for (let t = 0; t < end; t += 10) ctx.later(t + 1, () => {
          if (!e.isValid) return;
          const c = v.up(e.location, ctx.headOf(e) + 0.6);
          for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; ctx.glow(v.add(c, { x: Math.cos(a) * 0.4, y: 0, z: Math.sin(a) * 0.4 }), "fire", { size: 0.12, life: 0.55, color: [0.95, 0.08, 0.1] }); }
          ctx.streak(v.up(c, 0.55), v.up(c, -0.1), "steel", { step: 0.12, size: 0.13, life: 0.5 });   // a ring with a dagger over it
        });
        ctx.sound("mob.warden.heartbeat", e.location, { volume: 1, pitch: 0.8 }); ctx.sound("armor.equip_leather", ctx.player.location, { volume: 0.8, pitch: 0.7 });
        ctx.notify("§cMarked for death", 35);
        return ctx.hitEntity(e);
      },
    },
  },
};
