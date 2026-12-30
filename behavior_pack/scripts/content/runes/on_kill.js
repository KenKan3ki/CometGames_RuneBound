// General rune. How a rune file works: engine/runes.js.
export default {
  id: "on_kill",
  type: "rune",
  kind: "flow",
  name: "On Kill",
  description: "The rest only goes off if the skill before it kills.",
  spark: [1.0, 0.48, 0.44],
  icon: { glyph: ["cb....bc", "ccb..bcc", ".ccbbcc.", "..cddc..", "..cddc..", ".ccbbcc.", "ccb..bcc", "cb....bc"], colors: ["#7d1220", "#cc2f3c", "#ff7a70", "#ffe1d8"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:bone"],
  needsImpact: true,
  run(flow) { if (!flow.killed) flow.stop(); },
};
