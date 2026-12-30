// General rune. How a rune file works: engine/runes.js.
export default {
  id: "frostbite",
  type: "rune",
  kind: "modifier",
  name: "Frostbite",
  description: "Mobs it hits get Slowness III for 4 seconds.",
  casters: true,
  fits: ["strike", "shot", "area"], needs: ["hits"],
  costShare: 0.3,
  spark: [0.71, 0.93, 1.0],
  icon: { glyph: ["...cc...", "c..cc..c", ".cbccbc.", "ccccdccc", "ccdccccc", ".cbccbc.", "c..cc..c", "...cc..."], colors: ["#2a76ae", "#5fb8e8", "#b5ecff", "#ffffff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:cobblestone", "minecraft:snowball"],
  modify(cast) { cast.mod.frostbite = true; },
  onHit(ctx, mob) { ctx.shard(ctx.v.up(mob.location, 0.8), "frost", { count: 8, speed: 3 }); },
};
