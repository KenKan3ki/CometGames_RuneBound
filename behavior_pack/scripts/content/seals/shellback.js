// Runebound seal, always on while you wear it. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "shellback",
  type: "seal",
  goesOn: "armor",
  name: "Shellback",
  description: "Put it on a piece of armor. Crouch below half your health, and you take less damage (Resistance I).",
  icon: { glyph: [".######.", "########", "########", "########", "##+##+##", "########", "########", ".######."], colors: ["#96649a", "#f6def2"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:shulker_shell"],
  details: ["It doesn't add to Resistance from anything else.", "On two pieces it still counts once."],
  onTick(ctx) {
    const { have, max } = ctx.healthOf(), s = ctx.state(), on = ctx.player.isSneaking && have > 0 && have < max / 2;
    if (on) {
      ctx.topUp("resistance", 30);   // a moment at a time: it's over soon after you stand up
      if (!s.shelled) { ctx.wave(ctx.v.up(ctx.player.location, 0.2), "void", { radius: 0.9, count: 14, speed: 0.6, size: 0.12, life: 0.5 }); ctx.sound("mob.shulker.close", ctx.player.location, { volume: 0.6 }); }
    }
    s.shelled = on;
  },
};
