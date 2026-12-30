// Runebound Rogue: one foot here, one foot nowhere.
export default {
  id: "ghost_step",
  type: "spell",
  cls: "rogue",
  only: "dagger",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["lasts"], noRunes: ["twin"],   // which runes work on it (engine/runes.js)
  name: "Ghost Step",
  description: "You flicker, half here and half gone. Every other hit goes straight through you. Made for armor, on Get hurt.",
  level: 35,
  cost: 30,
  canCast: (ctx) => (ctx.pressed || !ctx.running("ghost_step") ? undefined : "~still half gone"),
  icon: { art16: true, glyph: [], colors: ["#c4cbd2", "#7d50d0"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:ender_pearl", "minecraft:gray_dye"],
  stats: [{ icon: "heal", value: "1 of 2", caption: "hits miss" }, { icon: "time", value: "4 sec", caption: "lasts" }],
  tools: {
    dagger: {
      text: "For 4 seconds, 1 of 2 hits and arrows on you does nothing: the first goes through you, the second lands, the third goes through, and so on. Falls, fire and explosions still hurt.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, end = ctx.now + ctx.lasts(80);
        const pale = [0.8, 0.82, 0.95], arm = () => {
          const left = end - ctx.now;
          if (left <= 0) return;
          ctx.guardNext(left, () => {
            ctx.burst(v.up(p.location, 1), "wind", { count: 16, speed: 3, size: 0.17, color: pale });
            ctx.sound("mob.phantom.swoop", p.location, { volume: 0.8, pitch: 1.6 });
            ctx.notify("§7Straight through you", 25);
            if (end > ctx.now) ctx.onNextHurt("ghost_step", end - ctx.now, arm);   // the next one lands, and then it's ready again
          });
        };
        arm();
        ctx.during("ghost_step", end - ctx.now, 4, (k) => { const side = v.rotY(v.flat(p.getViewDirection()), k % 2 ? 90 : -90); for (let h = 0; h < 4; h++) ctx.glow(v.add(v.up(p.location, 0.3 + h * 0.45), v.scale(side, 0.45)), "wind", { size: 0.3, life: 0.3, color: pale }); });   // your outline, a step to the side
        ctx.sound("mob.endermen.portal", p.location, { volume: 0.5, pitch: 1.8 });
        return { point: v.up(p.location, 1) };
      },
    },
  },
};
