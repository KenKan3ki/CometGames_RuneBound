// Runebound Summoner: one howl, and everyone's faster.
export default {
  id: "pack_howl",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["aid"], does: ["lasts", "radius"],   // which runes work on it (engine/runes.js)
  element: "nature",
  name: "Pack Howl",
  description: "Howl with your pack. Your minions run faster, and you and your party near you hit harder.",
  level: 31,
  cost: 20,
  canCast: (ctx) => (ctx.pressed || !ctx.running("pack_howl") ? undefined : "~still on"),
  icon: { art16: true, glyph: [], colors: ["#2aaab4", "#eef1f3"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:slime_ball", "minecraft:bone"],
  stats: [{ icon: "time", value: "10 sec", caption: "lasts" }, { icon: "area", value: "10 blocks", caption: "area" }],
  tools: {
    staff: {
      text: "For 10 seconds, all your minions get Speed II, and you and your party within 10 blocks get Strength I.",
      cast(ctx) {
        const { v } = ctx, me = ctx.player.location, end = ctx.lasts(200), pack = ctx.minions().map((m) => m.entity), people = ctx.playersNear(me, ctx.area(10));
        for (const e of pack) ctx.effect(e, "speed", 200, 1);
        for (const p of people) ctx.effect(p, "strength", 200, 0);
        for (let k = 0; k < 3; k++) ctx.later(k * 5 + 1, () => ctx.wave(v.up(ctx.player.location, 1.8 + k * 0.3), "nature", { radius: 0.4, count: 30, speed: 6, size: 0.18, life: 0.6 }));
        ctx.during("pack_howl", end, 20, () => { for (const e of [...pack, ...people]) if (e.isValid) ctx.rise(e.location, "nature", { count: 4, radius: 0.4, size: 0.13, life: 0.7 }); });
        ctx.sound("mob.wolf.big.growl", me, { volume: 1, pitch: 1.5 });
        ctx.sound("horn.call.1", me, { volume: 0.5, pitch: 1.4 });
        return { point: v.up(me, 1) };
      },
    },
  },
};
