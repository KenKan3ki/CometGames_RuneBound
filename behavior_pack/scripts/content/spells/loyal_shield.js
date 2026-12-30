// Runebound Summoner: your nearest minion takes half of a hit for you.
export default {
  id: "loyal_shield",
  type: "spell",
  cls: "summoner",
  only: "staff",
  armor: true,   // goes on armor too (gear_edit.js)
  shapes: ["aid"], does: ["heal"], noRunes: ["overflow"],   // which runes work on it (engine/runes.js)
  element: "nature",
  name: "Loyal Shield",
  description: "Your nearest minion throws itself in front of you and takes half of the hit. Made for armor, on Get hurt. On another trigger, it waits for the next hit.",
  level: 13,
  cost: 10,
  canCast: (ctx) => (!ctx.nearestMinion(24) ? "None of your minions is near" : ctx.trigger !== "hurt" && ctx.stillOn("nextHurt", "loyal") > 0 ? (ctx.pressed ? "Already waiting for a hit" : "~already waiting") : undefined),
  icon: { art16: true, glyph: [], colors: ["#2aaab4", "#a2f2ea"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:slime_ball", "minecraft:leather"],
  stats: [{ icon: "heal", value: "50%", caption: "healed" }, { icon: "reach", value: "24 blocks", caption: "your minion" }, { icon: "time", value: "10 sec", caption: "it waits" }],
  tools: {
    staff: {
      text: "50% of the damage is healed back, and your nearest minion within 24 blocks takes it. On a weapon, it's the next hit within 10 seconds.",
      cast(ctx) {
        const { v } = ctx;
        const cover = (damage) => {
          const m = ctx.nearestMinion(24);
          if (!m || !(damage > 0)) return;
          const at = v.up(ctx.player.location, 1);
          ctx.heal(ctx.player, damage / 2);
          try { m.entity.applyDamage(damage / 2); } catch { /* gone */ }
          ctx.streak(v.up(m.entity.isValid ? m.entity.location : at, 0.7), at, "nature", { step: 0.35, size: 0.14 });
          ctx.wave(at, "nature", { radius: 0.9, count: 20, speed: 0.4, size: 0.16, life: 0.5 });
          ctx.sound("item.shield.block", at, { volume: 0.7, pitch: 1.5 });
          ctx.sound("mob.wolf.bark", at, { volume: 0.6, pitch: 1 });
        };
        if (ctx.trigger === "hurt") cover(ctx.event?.damage ?? 0);
        else {
          ctx.onNextHurt("loyal", 200, ({ damage }) => cover(damage));
          const m = ctx.nearestMinion(24);
          if (m) ctx.rise(m.entity.location, "nature", { count: 12, radius: 0.5, size: 0.14, life: 0.9 });
          ctx.notify("§aYour minion watches over you", 40);
        }
        return { point: v.up(ctx.player.location, 1) };
      },
    },
  },
};
