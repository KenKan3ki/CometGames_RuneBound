// Summoner rune. How a rune file works: engine/runes.js.
import { minionsOf } from "../../engine/summons.js";
export default {
  id: "pact",
  type: "rune",
  kind: "modifier",
  name: "Pact",
  description: "10% cheaper for each living minion.",
  cls: "summoner",
  fits: ["aid", "strike", "shot"],
  priceMult: (player) => Math.max(0.2, 1 - 0.1 * minionsOf(player).length),
  costText: "10% off a minion",
  spark: [0.78, 0.63, 1.0],
  icon: { glyph: [".bcccb..", "bc...cb.", "c.d...c.", "c..bcccb", "bc.c..cc", ".bcc...c", "...cb.bc", "....ccc."], colors: ["#4a2390", "#8650e0", "#c8a0ff", "#f7edff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:egg"],
  modify() {},
};
