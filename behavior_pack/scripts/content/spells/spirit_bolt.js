// Runebound Summoner: a bolt that shows your minions who to bite.
export default {
  id: "spirit_bolt",
  type: "spell",
  kind: "strike",
  cls: "summoner",
  only: "staff",
  shapes: ["shot"], does: ["damage", "hits", "reach"], noRunes: ["pack_tactics"],   // which runes work on it (engine/runes.js)
  element: "nature",
  name: "Spirit Bolt",
  description: "Your hit lets go a bolt of spirit light. The mob it reaches is hurt, and all your minions run at it and hit it harder.",
  level: 7,
  charge: 4,
  icon: { art16: true, glyph: [], colors: ["#0f5560", "#a2f2ea"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:slime_ball", "minecraft:lapis_lazuli"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "damage" }, { icon: "damage", value: "+25%", caption: "minions" }, { icon: "time", value: "5 sec", caption: "lasts" }, { icon: "reach", value: "24 blocks", caption: "reach" }],
  tools: {
    staff: {
      text: "Flies up to 24 blocks and deals 2 hearts. For 5 seconds your minions go for that mob and deal 25% more damage to it.",
      cast(ctx) {
        return ctx.bolt({ element: "nature", style: "wake", mote: "soul", tint: "void", speed: 1.5, size: 0.22, model: "spirit_head", modelScale: 0.7, castSound: "mob.allay.item_given", hits: { damage: 4, knock: 0.2 },
          onHit(hit) {
            if (!hit.entity?.isValid) return;
            if (ctx.signalPets(hit.entity, 100)) ctx.sound("mob.wolf.bark", hit.point, { volume: 0.8, pitch: 1 });
            ctx.wave(ctx.v.up(hit.entity.location, 0.2), "nature", { radius: 0.8, count: 20, speed: 0.3, size: 0.15, life: 0.8 });
          } });
      },
    },
  },
};
