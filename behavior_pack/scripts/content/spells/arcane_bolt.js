// Runebound Mage, basic skill: the one every new Mage gets on the first-start screen. Easy to craft again.
export default {
  id: "arcane_bolt",
  type: "spell",
  kind: "active",
  cls: "mage",
  only: "wand",
  shapes: ["shot"], does: ["damage", "hits", "reach"], noRunes: ["catalyst"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Arcane Bolt",
  description: "Shoots a quick bolt of magic that bends a little toward mobs.",
  cost: 8,
  icon: { glyph: ["...#....", "..#+#...", ".#+++#..", "#+++++#.", ".#+++#..", "..#+#...", "...#....", "........"], colors: ["#7048e8", "#e5dbff"] },
  recipe: ["minecraft:paper", "minecraft:lapis_lazuli"],
  stats: [{ icon: "damage", value: "2.5 hearts", caption: "damage" }, { icon: "reach", value: "24 blocks", caption: "reach" }],
  tools: {
    wand: {
      text: "Flies up to 24 blocks and bends toward mobs on the way. Deals 2.5 hearts.",
      cast: (ctx) => ctx.bolt({ element: "arcane", style: "wake", mote: "twinkle", speed: 1.7, size: 0.2, homing: 3, model: "bolt_shard", modelScale: 0.65, hits: { damage: 5, knock: 0.2 } }),
    },
  },
};
