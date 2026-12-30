// Runebound Mage: fire damage over time.
export default {
  id: "firebolt",
  type: "spell",
  kind: "active",
  cls: "mage",
  only: "wand",
  shapes: ["shot"], does: ["damage", "hits", "reach"], noRunes: ["ignite"],   // which runes work on it (engine/runes.js)
  element: "fire",
  name: "Firebolt",
  description: "Shoots a fire bolt that sets the mob it hits on fire.",
  level: 2,          // the class level that unlocks it (the scroll is given then; it can also be crafted)
  cost: 14,
  icon: { glyph: ["...+....", "...#+...", "..##+...", ".###+#..", ".##++##.", "##+++##.", "##++###.", ".#####.."], colors: ["#d9480f", "#ffd43b"] },
  recipe: ["minecraft:paper", "minecraft:coal", "minecraft:flint"],
  stats: [{ icon: "damage", value: "3 hearts", caption: "damage" }, { icon: "time", value: "4 sec", caption: "burning" }, { icon: "reach", value: "24 blocks", caption: "reach" }],
  tools: {
    wand: {
      text: "Flies up to 24 blocks. Deals 3 hearts, then the mob burns for 4 seconds.",
      cast: (ctx) => ctx.bolt({ element: "fire", style: "dart", speed: 1.6, size: 0.24, model: "fire_charge", modelScale: 0.6, hits: { damage: 6, burn: 4, knock: 0.3 } }),
    },
  },
};
