// Runebound Fighter: a cut that opens a mob's armor for everyone.
export default {
  id: "sunder",
  type: "spell",
  kind: "active",
  cls: "fighter",
  only: "sword",
  shapes: ["strike"], does: ["damage", "hits", "lasts", "reach"],   // which runes work on it (engine/runes.js)
  name: "Sunder",
  description: "Cut a mob's armor open. After that, everything hurts it more: your hits, your friends' hits, even fire.",
  level: 18,
  cost: 2,
  icon: { art16: true, glyph: [], colors: ["#8b9199", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:iron_nugget", "minecraft:iron_nugget"],
  stats: [{ icon: "damage", value: "2.5 hearts", caption: "damage" }, { icon: "damage", value: "+25%", caption: "after it" }, { icon: "time", value: "6 sec", caption: "lasts" }, { icon: "reach", value: "4 blocks", caption: "reach" }],
  tools: {
    sword: {
      text: "The mob in front of you, up to 4 blocks away, takes about 2.5 hearts. For 6 seconds it takes 25% more damage from everyone.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(4), 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const at = () => v.up(e.location, 1.1);
        ctx.slash("steel", "chop", 4.2);
        ctx.sound("item.spear.attack_miss", ctx.player.location, { volume: 0.9, pitch: 0.8 });
        ctx.sound("random.anvil_land", e.location, { volume: 0.5, pitch: 1.6 });
        ctx.debris(at(), "steel", { count: 14, speed: 4, size: 0.1 });   // pieces of its armor
        ctx.apply(e, { damage: 4, knock: 0.15 }, ctx.flatDir, "steel");
        ctx.expose(e, 120, 0.25);
        for (let t = 4; t < ctx.lasts(120); t += 8) ctx.later(t, () => { if (e.isValid) for (const s of [-0.2, 0, 0.2]) ctx.glow(v.add(at(), { x: s, y: s * 1.6, z: 0 }), "gold", { size: 0.13, life: 0.42, color: [1, 0.25, 0.15] }); });   // the open cut
        return ctx.hitEntity(e);
      },
    },
  },
};
