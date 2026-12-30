// General rune. How a rune file works: engine/runes.js.
export default {
  id: "ignite",
  type: "rune",
  kind: "modifier",
  name: "Ignite",
  description: "Mobs it hits burn for 5 seconds.",
  casters: true,
  fits: ["strike", "shot", "area"], needs: ["hits"],
  costShare: 0.3,
  spark: [1.0, 0.71, 0.24],
  icon: { glyph: ["...b....", "...cb...", "..bccb..", ".bccccb.", ".ccddccb", "bccddccb", ".bcddcb.", "..bccb.."], colors: ["#a32c08", "#ee6a1a", "#ffb53c", "#fff3b0"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:fire_charge"],
  modify(cast) { cast.mod.ignite = 5; },
};
