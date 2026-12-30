// Runebound seal, always on while you hold the weapon. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "conductor",
  type: "seal",
  goesOn: "weapon",
  name: "Conductor",
  description: "Put it on your class weapon. When you set off an element reaction, 10% of your class bar comes back.",
  icon: { glyph: ["...++...", "..++++..", "....+...", "...##...", "..####..", "...##...", "...##...", ".######."], colors: ["#c86e42", "#ffe8d2"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:copper_ingot"],
  details: ["Like Water then Storm, or Poison then Fire. Once a second at most.", "An imbue seal gives any class an element."],
  onReaction(ctx) {
    const s = ctx.state();
    if (ctx.now - (s.conducted ?? -99) < 20) return;
    s.conducted = ctx.now;
    ctx.fillBar(0.1);
    ctx.rise(ctx.v.up(ctx.player.location, 0.3), "storm", { count: 8, radius: 0.6, size: 0.12, life: 0.6 });
  },
};
