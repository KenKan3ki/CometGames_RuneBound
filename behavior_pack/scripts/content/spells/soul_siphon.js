// Runebound Necromancer, basic skill: the one every new Necromancer gets on the first-start screen. Easy to craft again.
// Drains life from the mob you hit and heals you by what it took.
export default {
  id: "soul_siphon",
  type: "spell",
  kind: "strike",
  cls: "necromancer",
  only: "scythe",
  shapes: ["strike"], does: ["damage", "hits"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Soul Siphon",
  description: "Your hit drains life from the mob and heals you by the same amount.",
  charge: 5,
  icon: { art16: true, glyph: [], colors: ["#58d2cc", "#c8302a"] },   // drawn in tools/necro_art.py
  recipe: ["minecraft:paper", "minecraft:rotten_flesh"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "damage" }, { icon: "heal", value: "2 hearts", caption: "healing" }],
  tools: {
    scythe: {
      text: "The mob you hit takes 2 more hearts, and you heal by as much as that took.",
      cast(ctx) {
        const e = ctx.foe(4, 0.5);
        if (!e) return undefined;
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
