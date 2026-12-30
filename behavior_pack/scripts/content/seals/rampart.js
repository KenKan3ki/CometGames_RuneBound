// Runebound seal, always on while you wear it. What a seal file can say: engine/seal_hooks.js.
export default {
  id: "rampart",
  type: "seal",
  goesOn: "armor",
  name: "Rampart",
  description: "Put it on a piece of armor. Stand still for 2 seconds, and you take less damage until you move (Resistance I).",
  icon: { glyph: ["##.##.##", "##.##.##", "########", "########", "########", "########", "########", "........"], colors: ["#6d7686", "#f0ead8"] },
  recipe: ["minecraft:amethyst_shard", "minecraft:gold_ingot", "minecraft:stone_bricks"],
  details: ["Turning and fighting on the spot is fine. It doesn't add to Resistance from anything else.", "On two pieces it still counts once."],
  onTick(ctx) {
    const s = ctx.state(), at = ctx.player.location, w = s.rampart;
    if (!w || Math.hypot(at.x - w.at.x, at.y - w.at.y, at.z - w.at.z) > 0.3) { s.rampart = { at: { ...at }, since: ctx.now }; return; }
    if (ctx.now - w.since < 40) return;
    ctx.topUp("resistance", 30);   // a moment at a time: it's over soon after you move
    if (w.up) return;
    w.up = true;
    ctx.debris(ctx.v.up(at, 0.2), "earth", { count: 10, speed: 2, size: 0.08 });
    ctx.sound("dig.stone", at, { volume: 0.6, pitch: 0.7 });
  },
};
