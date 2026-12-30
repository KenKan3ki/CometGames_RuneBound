// Runebound Vanguard: the ground takes hold of them.
export default {
  id: "earthbind",
  type: "spell",
  kind: "active",
  cls: "vanguard",
  only: "mace",
  shapes: ["area"], does: ["hits", "radius", "lasts"], noRunes: ["linger", "pull"],   // which runes work on it (engine/runes.js)
  element: "earth",
  name: "Earthbind",
  description: "Stamp, and stone closes round the feet of every mob near you. They can't go anywhere, and they only see you.",
  level: 33,
  cost: 30,
  icon: { art16: true, glyph: [], colors: ["#63352c", "#7c7f8a"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:cobblestone", "minecraft:cobblestone", "minecraft:clay_ball"],
  stats: [{ icon: "time", value: "3 sec", caption: "held" }, { icon: "time", value: "10 sec", caption: "taunted" }, { icon: "area", value: "5 blocks", caption: "area" }],
  tools: {
    mace: {
      text: "Mobs within 5 blocks can't move for 3 seconds and are taunted for 10 seconds. They can still hit what's next to them.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = ctx.area(5);
        ctx.sound("mace.smash_ground", me, { volume: 1, pitch: 0.7 }); ctx.sound("dig.stone", me, { volume: 1, pitch: 0.5 });
        ctx.wave(v.up(me, 0.12), "earth", { radius: 0.5, count: 40, speed: r * 2.2, size: 0.22, life: 0.45 });
        ctx.shake(0.15, 0.25);
        let first;
        for (const e of ctx.mobsNear(me, r)) {
          first ??= e;
          ctx.apply(e, { slow: [60, 6] }, v.sub(e.location, me), "earth");
          if (e.typeId !== "minecraft:player") ctx.taunt(e, 200);
          for (let t = 0; t < ctx.lasts(60); t += 10) ctx.later(t + 1, () => { if (e.isValid) for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ctx.glow(v.add(e.location, { x: Math.cos(a) * 0.55, y: 0.15 + (k % 2) * 0.2, z: Math.sin(a) * 0.55 }), "earth", { size: 0.36, life: 0.6, shape: "chip" }); } });   // stone up to its knees
          ctx.debris(v.up(e.location, 0.2), "earth", { count: 10, speed: 3, size: 0.09 });
        }
        return ctx.hitEntity(first) ?? { point: v.up(me, 0.5) };
      },
    },
  },
};
