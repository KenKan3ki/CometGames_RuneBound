// Runebound Cleric: not today.
export default {
  id: "resurrection",
  type: "spell",
  kind: "active",
  cls: "cleric",
  only: "sceptre",
  shapes: ["aid"], does: ["reach"], noRunes: ["twin", "steady"],   // which runes work on it (engine/runes.js)
  subText: "brings them back with a quarter of their health",
  element: "holy",
  name: "Resurrection",
  description: "Call back a party member who just died. They return to the place where they fell.",
  level: 41,
  cost: 80,
  canCast: (ctx) => (ctx.fallenNear(ctx.player.location, ctx.reach(16)) ? undefined : ctx.pressed ? "Nobody has just died near you" : "~nobody to bring back"),
  icon: { art16: true, glyph: [], colors: ["#ffd64f", "#fffdf4"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:gold_ingot", "minecraft:totem_of_undying"],
  stats: [{ icon: "heal", value: "half", caption: "health" }, { icon: "time", value: "30 sec", caption: "from death" }, { icon: "reach", value: "16 blocks", caption: "reach" }],
  tools: {
    sceptre: {
      text: "Works on the party member who died last within 16 blocks of you, in the last 30 seconds. They come back with half their health. If they haven't pressed Respawn yet, it happens when they do.",
      cast(ctx) {
        const { v } = ctx, f = ctx.fallenNear(ctx.player.location, ctx.reach(16));
        if (!f) return undefined;
        const light = (at) => { for (let h = 0; h < 12; h++) ctx.later(h, () => { ctx.glow(v.up(at, 9 - h * 0.75), "holy", { size: 0.7, life: 0.9 }); ctx.glow(v.up(at, 8.6 - h * 0.75), "gold", { size: 0.5, life: 0.9 }); }); ctx.wave(v.up(at, 0.15), "gold", { radius: 0.5, count: 34, speed: 6, size: 0.22, life: 0.6 }); ctx.rise(at, "holy", { count: 30, radius: 0.8, size: 0.18, life: 1.5 }); ctx.sound("random.totem", at, { volume: 0.7, pitch: 1.1 }); };
        light(f.loc);
        ctx.sound("beacon.activate", ctx.player.location, { volume: 1, pitch: 1 });
        const now = ctx.raiseUp(f, ctx.mod.sub ? 0.25 : 0.5, (p) => { light(p.location); ctx.burst(v.up(p.location, 1), "holy", { count: 26, speed: 5, size: 0.18 }); });
        ctx.notify(now ? `§6${f.name} is back` : `§6${f.name} comes back when they press Respawn`, 60);
        return { point: v.up(f.loc, 1) };
      },
    },
  },
};
