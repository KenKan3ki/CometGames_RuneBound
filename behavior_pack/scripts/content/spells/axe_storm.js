// Runebound Barbarian: eight axes, and they all come home.
export default {
  id: "axe_storm",
  type: "spell",
  kind: "active",
  cls: "barbarian",
  only: "axe",
  shapes: ["shot", "area"], does: ["damage", "hits", "reach"], noRunes: ["pierce", "ricochet", "fork", "homing"],   // which runes work on it (engine/runes.js)
  name: "Axe Storm",
  description: "Throw axes in every direction at once. They fly out in a ring and come back to your hands.",
  level: 41,
  cost: 50,
  icon: { art16: true, glyph: [], colors: ["#8b9199", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:iron_ingot", "minecraft:iron_ingot"],
  stats: [{ icon: "damage", value: "2.5 hearts", caption: "each way" }, { icon: "damage", value: "8", caption: "axes" }, { icon: "reach", value: "8 blocks", caption: "reach" }],
  tools: {
    axe: {
      text: "Eight axes fly 8 blocks out and back. A mob they cross takes 2.5 hearts on the way out, and 2.5 hearts on the way back.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, from = v.up(ctx.here, 1.1), far = ctx.reach(8), out = new Set(), back = new Set(), sure = ctx.sure(), l = ctx.landLater();
        const axes = []; for (let k = 0; k < 8; k++) { const dir = v.rotY(ctx.flatDir, k * 45); axes.push({ dir, len: Math.min(far, ctx.wall(far, from, dir)?.dist ?? 99), m: ctx.model("axe", from, { dir }) }); }
        ctx.slash("steel", "spin", 3);
        ctx.sound("item.trident.throw", from, { volume: 1, pitch: 0.7 });
        for (let t = 0; t <= 20; t++) ctx.later(t, () => {
          const going = t <= 10, home = v.up(p.location, 1.1), seen = going ? out : back;
          for (const a of axes) {
            const tip = v.add(from, v.scale(a.dir, a.len)), was = a.at ?? from;
            a.at = going ? v.add(from, v.scale(a.dir, a.len * Math.sin(t / 10 * Math.PI / 2))) : v.add(home, v.scale(v.sub(tip, home), Math.cos((t - 10) / 10 * Math.PI / 2)));
            a.m?.move(a.at, a.dir);
            ctx.glow(a.at, "steel", { which: "trail", size: 0.14, life: 0.25 });
            for (const at of [a.at, v.scale(v.add(a.at, was), 0.5)]) for (const e of ctx.mobsNear(v.up(at, -1), 1.4)) {
              if (seen.has(e.id)) continue;
              seen.add(e.id);
              sure.apply(e, { damage: 5, knock: 0.25 }, going ? a.dir : v.scale(a.dir, -1), "steel");
              ctx.sound("item.trident.hit", e.location, { volume: 0.6, pitch: 0.9 });
              l.land(ctx.hitEntity(e));
            }
          }
          if (t % 5 === 0) ctx.sound("item.trident.riptide_1", home, { volume: 0.35, pitch: 1.5 });
          if (t === 20) { for (const a of axes) a.m?.remove(); ctx.sound("item.trident.return", home, { volume: 0.8, pitch: 0.9 }); l.done(); }
        });
        return l.promise;
      },
    },
  },
};
