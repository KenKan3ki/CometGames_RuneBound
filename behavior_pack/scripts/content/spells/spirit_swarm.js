// Runebound Summoner: a hit that wakes a swarm.
export default {
  id: "spirit_swarm",
  type: "spell",
  kind: "strike",
  cls: "summoner",
  only: "staff",
  shapes: ["strike"], does: ["damage", "hits"],   // which runes work on it (engine/runes.js)
  element: "nature",
  name: "Spirit Swarm",
  description: "Your hit wakes a swarm of tiny spirits that sting the mob.",
  level: 5,
  charge: 5,
  icon: { art16: true, glyph: [], colors: ["#5ad06a", "#eaffb0"] },   // art_scripts/scroll_redesign/pictures
  recipe: ["minecraft:paper", "minecraft:honeycomb", "minecraft:feather"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "damage" }],
  tools: {
    staff: {
      text: "Four small spirits sting the mob you hit, one after the other, for half a heart each: 2 hearts in all.",
      cast(ctx) {
        const { v } = ctx, e = ctx.foe(ctx.reach(4), 0.5);
        if (!e) { ctx.warn("§7No mob in reach"); return undefined; }
        const buzz = () => v.up(e.location, 1);
        ctx.sound("mob.bee.loop", buzz(), { volume: 0.7, pitch: 1.4 });
        for (let k = 0; k < 4; k++) ctx.later(4 + k * 11, () => {
          if (!e.isValid) return;
          const from = v.add(buzz(), v.scale(v.rotY(ctx.flatDir, 90 * k + 40), 1.6));
          ctx.streak(from, buzz(), "nature", { step: 0.25, size: 0.11 });
          ctx.apply(e, { damage: 1 }, v.sub(e.location, from), "nature");
          ctx.sound("mob.bee.sting", buzz(), { volume: 0.6, pitch: 1.4 });
        });
        ctx.swirl(e.location, "nature", { radius: 0.9, count: 18, speed: 2.4, size: 0.12, life: 1.2, gravity: 0.6 });
        return ctx.hitEntity(e);
      },
    },
  },
};
