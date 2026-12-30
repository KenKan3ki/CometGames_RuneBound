// Runebound Vanguard: a small castle, for a moment.
export default {
  id: "stone_bastion",
  type: "spell",
  kind: "hybrid",
  cls: "vanguard",
  only: "mace",
  shapes: ["area"], does: ["hits", "radius", "lasts"], noRunes: ["linger", "grounded", "pull", "force"],   // which runes work on it (engine/runes.js)
  name: "Stone Bastion",
  description: "Slam the ground, and a ring of stone shoulders up round you. Mobs can't get in. You and your party can walk through the gaps.",
  level: 31,
  cost: 40,
  charge: 5,
  icon: { art16: true, glyph: [], colors: ["#7c7f8a", "#55a036"] },   // drawn with the bedrock-mob skill (scroll_icons_batch6)
  recipe: ["minecraft:paper", "minecraft:stone_bricks", "minecraft:stone_bricks"],
  stats: [{ icon: "area", value: "2.5 blocks", caption: "area" }, { icon: "time", value: "6 sec", caption: "lasts" }],
  tools: {
    mace: {
      text: "For 6 seconds a ring of stone stands 2.5 blocks round the spot where you used it. Mobs inside are thrown out, and those outside are pushed back when they touch it. Arrows still fly over it. It places no blocks, and big bosses walk through.",
      cast(ctx) {
        const { v } = ctx, at = ctx.groundAt(ctx.here), r = ctx.area(2.5), ticks = ctx.lasts(120), met = new Set(), first = ctx.mobsNear(at, r + 0.8)[0];
        ctx.plant("bastion", "stone_bastion", at, ctx.running("bastion") + ticks, { scale: r / 2.5, dir: ctx.flatDir });
        ctx.sound("random.anvil_land", at, { volume: 0.7, pitch: 0.5 }); ctx.sound("mob.irongolem.hit", at, { volume: 0.9, pitch: 0.5 });
        for (let k = 0; k < 10; k++) ctx.later(1 + (k * 7 % 10), () => { const a = k * Math.PI / 5, q = v.add(at, { x: Math.cos(a) * r, y: 0.1, z: Math.sin(a) * r }); ctx.debris(q, "earth", { count: 7, speed: 3.5 }); if (k % 3 === 0) ctx.sound("dig.stone", q, { volume: 1, pitch: 0.6 }); });
        if (ctx.near({ location: at }, 6)) ctx.shake(0.15, 0.4);
        ctx.during("bastion", ticks, 3, () => {
          for (const e of ctx.mobsNear(at, r + 0.7)) {
            const d = v.sub(e.location, at), far = Math.hypot(d.x, d.z), out = far < 0.2 ? ctx.flatDir : d;
            if (Math.abs(d.y) > 2.4) continue;
            if (!met.has(e.id)) { met.add(e.id); ctx.apply(e, {}, out, "steel"); }
            ctx.keepOut(e, out, r + 0.7 - far);
            ctx.smoke(v.add(at, v.scale(v.flat(out), r)), "earth", { count: 2, speed: 0.6, size: 0.25, color: [0.6, 0.57, 0.5] });
          }
        });
        return ctx.hitEntity(first) ?? { point: v.up(at, 0.5) };
      },
    },
  },
};
