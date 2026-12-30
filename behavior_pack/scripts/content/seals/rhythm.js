// Runebound seal, always on while you hold the weapon. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "rhythm",
  type: "seal",
  goesOn: "weapon",
  name: "Rhythm",
  description: "Put it on your class weapon. Use 3 different skills within 6 seconds, and 15% of your class bar comes back.",
  icon: { glyph: ["...#####", "...#####", "...#...#", "...#...#", "...#...#", ".###.###", "########", ".##..##."], colors: ["#c0408a", "#ffffff"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:noteblock"],
  details: ["Skills you cast with a button count, and only the first scroll on it. Then it starts over."],
  onCast(ctx) {
    if (!ctx.pressed || !ctx.skill) return;
    const s = ctx.state(), l = (s.rhythm = (s.rhythm ?? []).filter((x) => ctx.now - x.at <= 120 && x.id !== ctx.skill.id));
    l.push({ id: ctx.skill.id, at: ctx.now });
    ctx.sound("note.pling", ctx.player.location, { volume: 0.5, pitch: [1, 1.26, 1.5][l.length - 1] });
    if (l.length < 3) return;
    s.rhythm = [];
    ctx.fillBar(0.15);
    ctx.rise(ctx.v.up(ctx.player.location, 0.3), "gold", { count: 10, radius: 0.6, size: 0.13, life: 0.7 });
  },
};
