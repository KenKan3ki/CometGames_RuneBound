// Runebound Barbarian: it isn't over until you say so.
export default {
  id: "endless_fury",
  type: "spell",
  kind: "active",
  cls: "barbarian",
  only: "axe",
  shapes: ["area", "aid"], does: ["damage", "hits", "radius", "lasts"], noRunes: ["twin", "frenzied", "linger", "quicken", "blood_price"],   // which runes work on it (engine/runes.js)
  subAt: "you", sub: { lastMult: 0.5 }, subText: ["adds half as much time to your Frenzy", "does half the damage"],
  name: "Endless Fury",
  description: "Only in Frenzy. You don't calm down. Every kill keeps you going, and every swing hits everyone around you.",
  level: 50,
  cost: 0,
  canCast: (ctx) => (!ctx.frenzied ? (ctx.pressed ? "Only in Frenzy" : "~not in Frenzy") : ctx.isOn("endless") ? (ctx.pressed ? "You're already at it" : "~already on") : undefined),
  icon: { art16: true, glyph: [], colors: ["#d4372f", "#f0821e"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:blaze_powder", "minecraft:blaze_powder", "minecraft:redstone"],
  stats: [{ icon: "time", value: "+6 sec", caption: "Frenzy" }, { icon: "time", value: "+2 sec", caption: "each kill" }, { icon: "damage", value: "2 hearts", caption: "each swing" }, { icon: "area", value: "4 blocks", caption: "area" }],
  tools: {
    axe: {
      text: "Your Frenzy lasts 6 seconds longer, and 2 seconds more for each mob you kill in it, 10 kills at most. Until it ends, each hit of your axe also takes 2 hearts from every mob within 4 blocks of you. It works once in a Frenzy.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, r = ctx.area(4), red = [1, 0.2, 0.05], first = ctx.mobsNear(ctx.here, r)[0];
        let kills = 0;
        const until = () => ctx.turnOn("endless", ctx.frenzyLeft());
        const hitAll = (c) => {
          const me = p.location;
          ctx.wave(v.up(me, 0.9), "fire", { radius: 0.6, count: 30, speed: r * 3, size: 0.24, life: 0.3, color: red }); ctx.sound("item.spear.attack_miss", me, { volume: 1, pitch: 0.6 });
          for (const e of ctx.mobsNear(me, r)) c.with({ mod: { ...c.mod, runes: ctx.mod.runes } }).apply(e, { damage: 4 }, v.sub(e.location, me), "steel");
        };
        ctx.moreFrenzy(ctx.lasts(120)); until();
        ctx.onEachHit("endless_fury", 1200, (mob, c) => { if (ctx.isOn("endless")) hitAll(c); });
        ctx.onEachKill("endless_fury", 1200, () => { if (!ctx.isOn("endless") || kills >= 10) return; kills++; ctx.moreFrenzy(40); until(); ctx.notify("§cEndless Fury: §7+2 seconds", 25); ctx.sound("mob.ravager.roar", p.location, { volume: 0.4, pitch: 1.4 }); });
        hitAll(ctx.sure());
        for (let k = 0; k < 3; k++) ctx.later(k * 4, () => ctx.wave(v.up(p.location, 0.3 + k * 0.7), "fire", { radius: 0.5, count: 34, speed: 7, size: 0.24, life: 0.45, color: red }));
        const glow = () => { if (!ctx.isOn("endless")) return; const side = v.rotY(v.flat(p.getViewDirection()), 90); for (const s of [-1, 1]) for (let j = 0; j < 4; j++) ctx.glow(v.add(v.up(p.location, 2 + j * 0.16), v.scale(side, s * (0.25 + j * 0.09))), "fire", { size: 0.2 - j * 0.035, life: 0.32, color: red }); ctx.later(5, glow); };   // horns of fire
        glow();
        ctx.sound("mob.ravager.roar", p.location, { volume: 1, pitch: 0.6 }); ctx.shake(0.25, 0.4);
        ctx.notify("§4Endless Fury!", 40);
        return ctx.hitEntity(first) ?? { point: v.up(p.location, 1) };
      },
    },
  },
};
