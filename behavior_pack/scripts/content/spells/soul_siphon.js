// Runebound Necromancer, basic skill: the one every new Necromancer gets on the first-start screen. Easy to craft again.
// Drains life from the mob you look at and heals you by what it took.
export default {
  id: "soul_siphon",
  type: "spell",
  cls: "necromancer",
  only: "scythe",
  shapes: ["strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Soul Siphon",
  description: "Drain life from the mob you look at and heal yourself by the same amount.",
  cost: 1,
  icon: { art16: true, glyph: [], colors: ["#58d2cc", "#c8302a"] },   // drawn in tools/necro_art.py
  recipe: ["minecraft:paper", "minecraft:rotten_flesh"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "damage" }, { icon: "heal", value: "2 hearts", caption: "healing" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    scythe: {
      text: "Deals 2 hearts to the mob you look at (up to 16 blocks away) and heals you by as much as it dealt.",
      cast(ctx) {
        const hit = ctx.ray(ctx.reach(16));
        const e = hit.entity;
        if (!e || !ctx.isFoe(e)) { ctx.warn("§7Look at a mob to drain it", 30); return; }
        const from = ctx.v.up(e.location, 1);
        const dealt = ctx.apply(e, { damage: 4 }, ctx.dir, "shadow");
        if (dealt > 0) ctx.heal(ctx.player, dealt);
        ctx.streak(from, ctx.v.up(ctx.player.location, 1.2), "shadow", { step: 0.35, size: 0.12 });
        ctx.rise(ctx.player.location, "shadow", { count: 8, radius: 0.4, size: 0.1, life: 0.6 });
        ctx.sound("mob.vex.charge", from, { volume: 0.8, pitch: 0.8 });
        return { entity: e, point: from };
      },
    },
  },
};
