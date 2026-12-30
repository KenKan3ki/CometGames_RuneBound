// Runebound Cleric: take mine.
export default {
  id: "martyr",
  type: "spell",
  kind: "active",
  cls: "cleric",
  only: "sceptre",
  shapes: ["aid"], does: ["heal", "radius"], noRunes: ["steady", "blood_price", "twin", "quicken"],   // which runes work on it (engine/runes.js)
  subText: ["takes 2 of your hearts", "gives your party half as much"],
  element: "holy",
  name: "Martyr",
  description: "Give your own life away. Your party near you get more of it than you had. With nobody there, heaven takes it, and pays for it.",
  level: 33,
  cost: 0,
  canCast: (ctx) => (ctx.healthOf().have > 8 ? undefined : ctx.pressed ? "You need more than 4 hearts for that" : "~not enough hearts"),
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#ffd64f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:gold_ingot", "minecraft:redstone", "minecraft:redstone"],
  stats: [{ icon: "damage", value: "4 hearts", caption: "of yours" }, { icon: "heal", value: "6 hearts", caption: "players" }, { icon: "mana", value: "40 Faith", caption: "alone" }, { icon: "area", value: "8 blocks", caption: "area" }],
  tools: {
    sceptre: {
      text: "Costs no Faith but 4 of your hearts. Party members within 8 blocks heal 6 hearts each. If no party member is near you, you get 40 Faith.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, me = p.location, others = ctx.playersNear(me, ctx.area(8)).filter((x) => x.id !== p.id);
        ctx.payHealth(8);
        ctx.burst(v.up(me, 1.2), "fire", { count: 20, speed: 3, size: 0.17, color: [0.95, 0.1, 0.15] });
        ctx.sound("mob.warden.heartbeat", me, { volume: 1, pitch: 0.7 }); ctx.sound("beacon.power", me, { volume: 1, pitch: 0.9 });
        for (const f of others) { ctx.streak(v.up(me, 1.2), v.up(f.location, 1), "gold", { step: 0.3, size: 0.2, life: 0.5, color: [1, 0.35, 0.3] }); ctx.later(4, () => { if (f.isValid) { ctx.heal(f, 12); ctx.rise(f.location, "holy", { count: 22, radius: 0.6, size: 0.16, life: 1.1 }); } }); }
        if (!others.length) { ctx.gain(40); ctx.streak(v.up(me, 1.5), v.up(me, 7), "gold", { step: 0.3, size: 0.24, life: 0.6 }); ctx.notify("§6+40 Faith", 35); }
        return { point: v.up(me, 1) };
      },
    },
  },
};
