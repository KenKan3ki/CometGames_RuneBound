// Runebound Bard: for them, not for you.
export default {
  id: "requiem",
  type: "spell",
  kind: "active",
  cls: "bard",
  only: "instrument",
  shapes: ["area"], does: ["damage", "hits", "radius"], noRunes: ["linger", "pull", "twin"],   // Twin would cost more than the whole bar; which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Requiem",
  description: "Play the song for the dead a little early. It takes a piece of every mob that hears it, and each one that falls makes it heavier for the rest.",
  level: 47,
  cost: 60,
  icon: { art16: true, glyph: [], colors: ["#2b1d3f", "#c4cbd2"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:wither_rose", "minecraft:note_block"],
  stats: [{ icon: "damage", value: "4 hearts", caption: "damage" }, { icon: "damage", value: "2 hearts", caption: "each death" }, { icon: "area", value: "12 blocks", caption: "area" }],
  tools: {
    instrument: {
      text: "Every mob within 12 blocks of you takes 4 hearts. Each time one of them dies in the next 3 seconds, all the others take 2 hearts more.",
      cast(ctx) {
        const { v } = ctx, me = { ...ctx.here }, r = ctx.area(12), sure = ctx.sure(), more = ctx.ticking(), l = ctx.landLater(), dark = [0.35, 0.22, 0.5], mobs = ctx.mobsNear(me, r), side = v.rotY(ctx.flatDir, 90);
        const toll = (at, first) => { ctx.wave(v.up(at, 0.4), "shadow", { radius: 0.6, count: 44, speed: first ? r * 1.6 : 9, size: 0.26, life: 0.6, color: dark }); ctx.sound("note.bell", at, { volume: 1, pitch: 0.5 }); };
        [0.6, 0.71, 0.9].forEach((pitch, k) => ctx.later(k * 3, () => ctx.sound("note.didgeridoo", me, { volume: 1, pitch })));
        for (let t = 0; t < 24; t += 6) ctx.later(t + 1, () => { const c = v.up(ctx.player.location, 2.6); for (let y = 0; y <= 4; y++) ctx.glow(v.add(v.up(c, y * 0.18), v.scale(side, 0.16)), "shadow", { size: 0.18, life: 0.4, color: dark }); for (const x of [0, -0.14]) ctx.glow(v.add(c, v.scale(side, x)), "shadow", { size: 0.3, life: 0.4, color: dark }); ctx.glow(v.add(v.up(c, 0.64), v.scale(side, 0.34)), "shadow", { size: 0.2, life: 0.4, color: dark }); });   // a black note over you
        for (const e of mobs) ctx.onDeath(e, 60, (at) => {
          toll(at, false); ctx.rise(at, "shadow", { count: 16, radius: 0.5, size: 0.2, life: 1.1, color: dark });
          ctx.later(4, () => { for (const o of mobs) if (o.isValid && o.id !== e.id) { ctx.streak(v.up(at, 1), v.up(o.location, 1), "shadow", { step: 0.6, size: 0.16, color: dark }); more.apply(o, { damage: 4 }, v.sub(o.location, at), "shadow"); } });
        });
        ctx.later(9, () => { toll(me, true); ctx.shake(0.15, 0.4); for (const e of mobs) if (e.isValid) { sure.apply(e, { damage: 8 }, v.sub(e.location, me), "shadow"); ctx.rise(e.location, "shadow", { count: 9, radius: 0.4, size: 0.17, life: 0.8, color: dark }); l.land(ctx.hitEntity(e)); } l.done(); });
        return l.promise;
      },
    },
  },
};
