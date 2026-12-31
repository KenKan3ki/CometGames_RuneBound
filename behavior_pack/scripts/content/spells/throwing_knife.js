// Runebound Rogue: a knife for the mobs you can't reach.
export default {
  id: "throwing_knife",
  type: "spell",
  kind: "active",
  cls: "rogue",
  only: "dagger",
  shapes: ["shot"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  name: "Throwing Knife",
  description: "Throw a knife straight ahead. It gives a combo point when it hits, so you can start a combo from afar.",
  level: 5,
  cost: 15,
  icon: { art16: true, glyph: [], colors: ["#8b9199", "#94612f"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:iron_nugget", "minecraft:string"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "damage" }, { icon: "damage", value: "+1", caption: "combo" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    dagger: {
      text: "Flies up to 16 blocks. Deals 2 hearts and gives 1 combo point.",
      cast(ctx) {
        return ctx.bolt({ element: "steel", style: "wake", mote: "spark", model: "throwing_knife", modelScale: 0.9, speed: 2.1, range: 16, size: 0.14, castSound: "item.trident.throw", hits: { damage: 4, knock: 0.15 },
          onHit(hit) { if (hit.entity) ctx.addCombo(1); } });
      },
    },
  },
};
