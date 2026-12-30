// Runebound Barbarian: every hit you take makes you angrier.
export default {
  id: "pain_into_power",
  type: "spell",
  cls: "barbarian",
  only: "axe",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: [], noRunes: ["quicken", "steady"],   // which runes work on it (engine/runes.js)
  name: "Pain Into Power",
  description: "Each hit you take fills your Rage a little more. Made for armor, on Get hurt. On another trigger, it waits for the next hit you take.",
  level: 11,
  cost: 0,
  canCast: (ctx) => (ctx.trigger !== "hurt" && ctx.stillOn("nextHurt", "pain") > 0 ? (ctx.pressed ? "Already waiting for a hit" : "~already waiting") : undefined),
  icon: { art16: true, glyph: [], colors: ["#8e1a1a", "#f0821e"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:redstone", "minecraft:redstone"],
  stats: [{ icon: "mana", value: "5 rage", caption: "each hit" }, { icon: "time", value: "10 sec", caption: "it waits" }],
  tools: {
    axe: {
      text: "A hit from a mob gives you 5 Rage on top of the usual. On a weapon, it's the next hit within 10 seconds.",
      cast(ctx) {
        const { v } = ctx, red = [0.9, 0.15, 0.08];
        const rage = () => {
          ctx.gain(5);
          ctx.burst(v.up(ctx.player.location, 1.2), "fire", { count: 14, speed: 3, size: 0.16, color: red });
          ctx.rise(ctx.player.location, "fire", { count: 10, radius: 0.5, size: 0.14, life: 0.7, color: red });
          ctx.sound("mob.ravager.roar", ctx.player.location, { volume: 0.25, pitch: 1.7 });
        };
        if (ctx.trigger === "hurt") rage();
        else {
          ctx.onNextHurt("pain", 200, rage);
          ctx.wave(v.up(ctx.player.location, 1), "fire", { radius: 0.9, count: 16, speed: 0.1, size: 0.14, life: 0.6, color: red });
          ctx.notify("§cCome on, hit me", 40);
        }
        return { point: v.up(ctx.player.location, 1) };
      },
    },
  },
};
