// Runebound Ranger: your next arrows fly true.
export default {
  id: "eagle_eye",
  type: "spell",
  kind: "active",
  cls: "ranger",
  only: "bow",
  shapes: ["aid"], does: [], noRunes: ["quicken"],   // which runes work on it (engine/runes.js)
  subText: "changes 2 arrows in place of 3",
  name: "Eagle Eye",
  description: "Take a breath and look closely: your next arrows fly in a straight line, without dropping, and hit harder. Best on Crouch + overdraw.",
  level: 12,
  cost: 15,
  icon: { art16: true, glyph: [], colors: ["#e6a817", "#2b1d16"] },   // drawn in tools/scrolls_026.py
  recipe: ["minecraft:paper", "minecraft:arrow", "minecraft:glowstone_dust"],
  stats: [{ icon: "damage", value: "3", caption: "arrows" }, { icon: "damage", value: "+30%", caption: "damage" }, { icon: "time", value: "30 sec", caption: "to use" }],
  tools: {
    bow: {
      text: "Your next 3 normal arrows within 30 seconds fly perfectly straight and deal 30% more damage. They leave a gold trail.",
      cast(ctx) {
        const { v } = ctx, eye = v.up(ctx.player.location, 1.6);
        ctx.eagleEye(ctx.half(3), 1.3, 600);
        ctx.wave(v.up(ctx.player.location, 0.2), "gold", { radius: 0.6, count: 20, speed: 0.8, size: 0.14, life: 0.7 });
        for (let k = 0; k < 3; k++) ctx.later(k * 4 + 1, () => { ctx.glow(v.add(eye, v.scale(ctx.dir, 1.5 + k)), "gold", { size: 0.3 - k * 0.06, life: 0.4 }); ctx.sound("note.pling", eye, { volume: 0.6, pitch: 1.2 + k * 0.25 }); });
        ctx.notify("§aEagle Eye: §7your next 3 arrows fly straight", 50);
        return { point: eye };
      },
    },
  },
};
