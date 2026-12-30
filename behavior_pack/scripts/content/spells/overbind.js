// Runebound Summoner: more than you should hold, for a moment.
export default {
  id: "overbind",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["aid"], does: ["lasts"], noRunes: ["twin"],   // which runes work on it (engine/runes.js)
  subText: ["lasts half as long", "gives half the mana at once"],
  element: "nature",
  name: "Overbind",
  description: "Stretch the bond with your minions past its limit. For a while, you can keep more of them. When it ends, the ones that don't fit leave.",
  level: 38,
  cost: 20,
  canCast: (ctx) => (ctx.overbinding() ? (ctx.pressed ? "You're already overbound" : "~already") : undefined),
  icon: { art16: true, glyph: [], colors: ["#a2f2ea", "#7d50d0"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:slime_ball", "minecraft:ender_pearl", "minecraft:ender_pearl"],
  stats: [{ icon: "mana", value: "40 mana", caption: "more" }, { icon: "time", value: "20 sec", caption: "lasts" }],
  tools: {
    staff: {
      text: "For 20 seconds you hold 40 more mana and can lock 40 more in minions. You get that mana at once. When it ends, the newest minions leave until the rest fits again.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, end = ctx.lasts(400);
        ctx.overbind(end); ctx.gain(40);
        const links = (r) => { for (let k = 0; k < 14; k++) { const a = k * 0.449; ctx.glow(v.add(p.location, { x: Math.cos(a) * r, y: 1 + (k % 2) * 0.18, z: Math.sin(a) * r }), k % 2 ? "nature" : "arcane", { size: k % 2 ? 0.22 : 0.13, life: 0.45 }); } };
        for (let k = 0; k < 5; k++) ctx.later(k * 2 + 1, () => links(0.6 + k * 0.4));   // the chain gives way
        ctx.during("overbind", end, 10, () => links(1.2));
        ctx.sound("beacon.power", p.location, { volume: 1, pitch: 0.7 });
        ctx.sound("armor.equip_chain", p.location, { volume: 1, pitch: 0.7 });
        ctx.notify("§a+40 mana, and room for more minions", 50);
        return { point: v.up(p.location, 1) };
      },
    },
  },
};
