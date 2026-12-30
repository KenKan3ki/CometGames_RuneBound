// Runebound Summoner: thorns that tie a mob down for your minions.
export default {
  id: "thorn_leash",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["strike"], does: ["hits", "reach"], noRunes: ["force", "pull", "pack_tactics"],   // which runes work on it (engine/runes.js)
  element: "nature",
  name: "Thorn Leash",
  description: "Thorns shoot out of the ground and tie a mob to its spot, and your minions go for it.",
  level: 24,
  cost: 20,
  icon: { art16: true, glyph: [], colors: ["#55a036", "#63352c"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:slime_ball", "minecraft:vine"],
  stats: [{ icon: "time", value: "4 sec", caption: "held" }, { icon: "damage", value: "+25%", caption: "minions" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    staff: {
      text: "The mob you look at, up to 16 blocks away, can't move for 4 seconds. Your minions deal 25% more damage to it in that time. It can still hit what stands next to it.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(16), 0.85);
        if (!e) { ctx.warn("§7Look at a mob to tie it down"); return undefined; }
        const at = { ...e.location }, end = ctx.lasts(80);
        ctx.model("vines", at, { life: end / 20 });
        ctx.apply(e, { effects: [["slowness", 80, 6]] }, ctx.dir, "nature");
        ctx.signalPets(e, end);
        ctx.debris(v.up(at, 0.1), "earth", { count: 10, speed: 3, size: 0.07 });
        for (let t = 0; t < end; t += 6) ctx.later(t + 1, () => { if (e.isValid) { const a = t * 0.5; for (const s of [0, Math.PI]) ctx.glow(v.add(e.location, { x: Math.cos(a + s) * 0.55, y: 0.3 + (t % 18) / 18, z: Math.sin(a + s) * 0.55 }), "nature", { size: 0.17, life: 0.4 }); } });
        ctx.sound("mob.evocation_fangs.attack", at, { volume: 0.7, pitch: 1.4 });
        ctx.sound("dig.grass", at, { volume: 1, pitch: 0.7 });
        return ctx.hitEntity(e);
      },
    },
  },
};
