// Ranger rune. How a rune file works: engine/runes.js.
export default {
  id: "pet_signal",
  type: "rune",
  kind: "modifier",
  name: "Pet Signal",
  description: "Your pets run at the mob it hits and deal 25% more to it for 5 seconds.",
  cls: "ranger",
  fits: ["strike", "shot"], needs: ["hits"],
  costShare: 0.25,
  spark: [0.87, 0.65, 0.36],
  icon: { glyph: [".cb..bc.", ".cc..cc.", "cb.bb.bc", "cc.cc.cc", "..cccc..", ".cccccc.", ".cccccc.", "..cb.cb."], colors: ["#5a3414", "#a5682c", "#dfa75c", "#ffeac4"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:lead"],
  onHit(ctx, mob) { if (ctx.once("signal") && !ctx.signalPets(mob, 100)) ctx.notify("§7No pet near you to signal", 30); },
};
