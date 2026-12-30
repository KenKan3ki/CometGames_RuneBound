// Summoner rune. How a rune file works: engine/runes.js.
export default {
  id: "pack_tactics",
  type: "rune",
  kind: "modifier",
  name: "Pack Tactics",
  description: "Your minions rush the mob it hits and deal 25% more to it for 5 seconds.",
  cls: "summoner",
  fits: ["strike", "shot"], needs: ["hits", "target"],
  costShare: 0.25,
  spark: [0.9, 0.87, 0.75],
  icon: { glyph: ["b..b..b.", "cb.cb.cb", "ccbccbcc", ".cc.cc.c", "b..b..b.", "cb.cb.cb", "ccbccbcc", ".cc.cc.c"], colors: ["#6e6750", "#b3aa88", "#e6dfc0", "#fffdf0"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:porkchop"],
  onHit(ctx, mob) { if (ctx.once("tactics")) ctx.signalPets(mob, 100); },
};
