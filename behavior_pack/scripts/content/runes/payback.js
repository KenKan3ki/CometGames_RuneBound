// Vanguard rune. How a rune file works: engine/runes.js.
export default {
  id: "payback",
  type: "rune",
  kind: "modifier",
  name: "Payback",
  description: "Adds a quarter of the damage you took in the last 5 seconds.",
  cls: "vanguard",
  fits: ["strike", "area"], needs: ["damage"],
  costShare: 0.3,
  spark: [1.0, 0.71, 0.24],
  icon: { glyph: ["b..bb..b", "c..cc..c", "cb.cc.bc", "cc.cc.cc", "bccccccb", ".bcddcb.", "..cddc..", "..bccb.."], colors: ["#a32c08", "#ee6a1a", "#ffb53c", "#fff3b0"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:cactus"],
  modify(cast) {
    const now = cast.ctx.now, taken = (cast.ctx.state().taken ?? []).filter((t) => now - t.at <= 100).reduce((n, t) => n + t.n, 0);
    cast.mod.payback = taken * 0.25;
    if (taken > 0) cast.ctx.notify(`§6Payback: +${(taken / 8).toFixed(1)} hearts`, 30);
  },
};
