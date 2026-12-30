// Runebound Barbarian: the closer to death, the louder.
export default {
  id: "undying_rage",
  type: "spell",
  kind: "guard",
  cls: "barbarian",
  only: "axe",
  shapes: ["aid"], does: ["lasts"], noRunes: ["empower", "steady", "twin", "blood_price", "quicken"],   // which runes work on it (engine/runes.js)
  name: "Undying Rage",
  description: "You should be dead. You're furious instead. Best on Low health.",
  level: 27,
  charge: 2,
  canCast: (ctx) => (ctx.frenzied ? "~already in Frenzy" : ctx.trigger === "low_hp" || ctx.healthOf().have <= 6 ? undefined : ctx.pressed ? "Only when you're under 3 hearts" : "~you're fine"),
  icon: { art16: true, glyph: [], colors: ["#8e1a1a", "#f0821e"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:redstone", "minecraft:blaze_powder"],
  stats: [{ icon: "mana", value: "100 Rage", caption: "at once" }, { icon: "time", value: "8 sec", caption: "Frenzy" }],
  tools: {
    axe: {
      text: "Gives you 100 Rage at once, so Frenzy starts: for 8 seconds every skill is free and your axe heals you. It only works when you have 3 hearts or less.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, me = p.location, red = [0.95, 0.12, 0.05];
        ctx.frenzy(); if (ctx.mod.sub) ctx.moreFrenzy(-ctx.frenzyLeft() / 2);
        for (let k = 0; k < 3; k++) ctx.later(k * 4, () => { ctx.wave(v.up(p.location, 0.3 + k * 0.6), "fire", { radius: 0.5, count: 30, speed: 6, size: 0.2, life: 0.45, color: red }); ctx.sound("mob.warden.heartbeat", p.location, { volume: 1, pitch: 0.8 + k * 0.2 }); });
        ctx.rise(me, "fire", { count: 30, radius: 0.7, size: 0.2, life: 0.9 });
        ctx.sound("mob.ravager.roar", me, { volume: 1, pitch: 0.8 });
        ctx.shake(0.2, 0.4);
        ctx.notify("§cYou won't die here!", 40);
        return { point: v.up(me, 1) };
      },
    },
  },
};
