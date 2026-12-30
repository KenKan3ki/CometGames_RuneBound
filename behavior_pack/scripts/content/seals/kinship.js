// Runebound seal, always on while you wear it. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "kinship",
  type: "seal",
  goesOn: "armor",
  name: "Kinship",
  description: "Put it on a piece of armor. Each other player in your party within 8 blocks makes you deal 5% more damage, up to 20%.",
  icon: { glyph: [".##..++.", ".##..++.", "........", ".###+++.", "####++++", "####++++", "####++++", "........"], colors: ["#c47a2c", "#fff4d8"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:candle"],
  details: ["Turn on Party in the Grimoire. Your weapon, arrows and skills all count.", "On two pieces it still counts once."],
  extraDamage(ctx, mob, hit) { return hit.damage * 0.05 * Math.min(4, ctx.playersNear(ctx.player.location, 8).filter((p) => p.id !== ctx.player.id).length); },
};
