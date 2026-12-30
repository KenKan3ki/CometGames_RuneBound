// Runebound Cleric: up, and then gently down.
export default {
  id: "wings_of_light",
  type: "spell",
  kind: "hybrid",
  cls: "cleric",
  only: "sceptre",
  shapes: ["move"], does: ["lasts"],   // which runes work on it (engine/runes.js)
  subText: ["lifts you as high", "lets you float for half as long"],
  element: "holy",
  name: "Wings of Light",
  description: "Wings of light lift you into the air. Then you glide down slowly to wherever you walk.",
  level: 29,
  cost: 30,
  charge: 4,
  twinDelay: 130,
  noSplit: true,
  canCast: (ctx) => (ctx.pressed || !ctx.running("wings") ? undefined : "~still flying"),
  icon: { art16: true, glyph: [], colors: ["#fffdf4", "#ffd64f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:gold_ingot", "minecraft:feather", "minecraft:feather"],
  stats: [{ icon: "reach", value: "8 blocks", caption: "up" }, { icon: "time", value: "5 sec", caption: "gliding" }, { icon: "heal", value: "all", caption: "of the fall" }],
  tools: {
    sceptre: {
      text: "You rise about 8 blocks. After that you fall slowly for 5 seconds, and if you still fall when the wings are gone, that fall is healed back.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, end = ctx.lasts(100);
        ctx.push(p, v.scale(ctx.moving({ x: 0, y: 0, z: 0 }), 0.4), 1.18);
        ctx.later(10, () => { ctx.effect(p, "slow_falling", 100, 0); });
        ctx.softLanding(end + 200);
        const flap = (t) => { const back = v.rotY(ctx.flatDir, 180), look = v.flat(p.getViewDirection()), side = v.rotY(look, 90), from = v.add(v.up(p.location, 1.3), v.scale(look, -0.3)), beat = Math.sin(t * 0.5) * 0.35; for (const s of [-1, 1]) for (let k = 1; k <= 6; k++) ctx.glow(v.add(v.add(from, v.scale(side, s * k * 0.3)), { x: 0, y: 0.5 + k * 0.09 - (k > 3 ? (k - 3) * 0.16 : 0) + beat * k * 0.12, z: 0 }), k % 2 ? "holy" : "gold", { size: 0.3 - k * 0.025, life: 0.22 }); return back; };
        ctx.during("wings", end + 10, 3, (k) => { if (k > 5 && p.isOnGround) return; flap(k); });
        ctx.wave(v.up(p.location, 0.1), "holy", { radius: 0.5, count: 26, speed: 3.5, size: 0.18, life: 0.5 });
        ctx.sound("mob.phantom.flap", p.location, { volume: 1, pitch: 0.8 });
        ctx.sound("note.chime", p.location, { volume: 0.8, pitch: 1.2 });
        return { point: v.up(p.location, 1) };
      },
    },
  },
};
