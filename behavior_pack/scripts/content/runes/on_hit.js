// General rune. How a rune file works: engine/runes.js.
export default {
  id: "on_hit",
  type: "rune",
  kind: "flow",
  name: "On Hit",
  description: "If the skill before it hits, the rest goes off from there. If it misses, the rest doesn't go off.",
  spark: [0.5, 0.92, 0.82],
  details: ["§8For a Mage, the sub after it goes off at full strength, still for half its price, if the one before it hits a mob."],
  icon: { glyph: ["........", "....cb..", "....ccb.", "bccccccd", "bccccccd", "....ccb.", "....cb..", "........"], colors: ["#0f6660", "#22a896", "#7fead2", "#e9fff9"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:slime_ball"],
  needsImpact: true,   // the chain waits until the skill before it has hit or missed
  run(flow) { if (flow.landed) flow.continueFrom(flow.impact.point ?? flow.ctx.center); else flow.stop(); },
};
