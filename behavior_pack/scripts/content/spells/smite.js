// Runebound Cleric, basic skill: the one every new Cleric gets on the first-start screen. Easy to craft again.
export default {
  id: "smite",
  type: "spell",
  kind: "strike",
  cls: "cleric",
  only: "sceptre",
  shapes: ["shot"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Smite",
  description: "Your hit throws a ball of holy light that bends toward mobs. Undead take double damage.",
  charge: 4,
  icon: { art16: true, glyph: [], colors: ["#f0d060", "#fff8d0"] },   // drawn in tools/art_icons.py
  recipe: ["minecraft:paper", "minecraft:gold_nugget"],
  stats: [{ icon: "damage", value: "2.5 hearts", caption: "damage" }, { icon: "damage", value: "5 hearts", caption: "to undead" }, { icon: "reach", value: "24 blocks", caption: "reach" }],
  tools: {
    sceptre: {
      text: "Flies up to 24 blocks and bends toward mobs. Deals 2.5 hearts, or 5 hearts to undead like zombies and skeletons. The damage it deals fills your Faith.",
      cast: (ctx) => ctx.bolt({ element: "holy", style: "wake", mote: "star", tint: "gold", speed: 1.5, size: 0.22, homing: 2, model: "smite_sun", modelScale: 0.9,
        hits: { damage: 5, knock: 0.3 } }),
    },
  },
};
