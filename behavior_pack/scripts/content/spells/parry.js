// Runebound Fighter: turn a hit away and lose nothing.
export default {
  id: "parry",
  type: "spell",
  kind: "hybrid",
  cls: "fighter",
  only: "sword",
  shapes: ["aid"], does: ["lasts"], noRunes: ["twin"],   // which runes work on it (engine/runes.js)
  subText: ["works for half a second", "gives back half an action"],
  name: "Parry",
  description: "Turn your sword into the next hit. If one comes in time, it does nothing at all and you get your action back.",
  level: 24,
  cost: 1,
  charge: 3,
  canCast: (ctx) => (ctx.pressed || !ctx.guarding() ? undefined : "~still up"),
  icon: { art16: true, glyph: [], colors: ["#eef1f3", "#ffd64f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:shield"],
  stats: [{ icon: "time", value: "1 sec", caption: "to be hit" }, { icon: "mana", value: "1 action", caption: "back" }],
  tools: {
    sword: {
      text: "For 1 second, the next hit or arrow on you deals no damage and gives you back 1 action. Falls, fire and explosions still hurt.",
      cast(ctx) {
        const { v } = ctx, front = () => v.add(v.up(ctx.player.location, 1.3), v.scale(ctx.player.getViewDirection(), 0.8));
        const upright = (el, life, size = 0.2) => { for (let k = -2; k <= 3; k++) ctx.glow(v.up(front(), k * 0.2), el, { size: size - Math.abs(k) * 0.015, life }); };
        upright("steel", 0.5);
        for (let t = 6; t < ctx.lasts(20); t += 6) ctx.later(t, () => { if (ctx.guarding()) upright("steel", 0.35, 0.16); });
        ctx.guardNext(ctx.lasts(20), ({ by }, c) => {
          c.gain(1);
          const at = front();
          for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, r = k % 2 ? 0.35 : 0.7; ctx.streak(at, v.add(at, { x: Math.cos(a) * r, y: Math.sin(a) * r, z: 0 }), "gold", { step: 0.16, size: 0.16 }); }
          ctx.burst(at, "gold", { count: 16, speed: 4.5, size: 0.13 });
          ctx.sound("item.shield.block", at, { volume: 1, pitch: 1.6 }); ctx.sound("random.anvil_land", at, { volume: 0.5, pitch: 1.9 });
          if (by?.isValid && ctx.near(by, 4)) ctx.push(by, v.scale(v.flat(v.sub(by.location, ctx.player.location)), 0.7), 0.15);
          ctx.notify("§6Parried! §7+1 action", 35);
        });
        ctx.sound("item.spear.attack_miss", ctx.player.location, { volume: 0.6, pitch: 1.8 });
        return { point: v.up(ctx.player.location, 1) };
      },
    },
  },
};
