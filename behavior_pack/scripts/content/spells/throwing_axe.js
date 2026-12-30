// Runebound Barbarian: the axe spins out and comes back (the approved SpellBook axe model).
export default {
  id: "throwing_axe",
  type: "spell",
  kind: "active",
  cls: "barbarian",
  only: "axe",
  shapes: ["shot"], does: ["damage", "hits", "reach"], noRunes: ["pierce", "ricochet"],   // which runes work on it (engine/runes.js)
  name: "Throwing Axe",
  description: "Throw a spinning axe that flies out and comes back to you, hitting mobs both ways.",
  level: 4,
  cost: 20,
  icon: { art16: true, glyph: [], colors: ["#8a6b45", "#c9b48a"] },   // drawn in tools/art_icons.py
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:stick"],
  stats: [{ icon: "damage", value: "2.5 hearts", caption: "each way" }, { icon: "reach", value: "10 blocks", caption: "reach" }],
  tools: {
    axe: {
      text: "The axe flies up to 10 blocks (it stops at walls) and comes back. Every mob it touches takes 2.5 hearts going out, and 2.5 hearts again coming back.",
      cast(ctx) {
        const { v } = ctx, fwd = v.norm(v.flat(ctx.aimed(ctx.reach(10)))), out = new Set(), back = new Set(), l = ctx.landLater();
        const start = v.up(ctx.player.location, 1.2);
        let far = 10 * (ctx.mod.rangeMult ?? 1);
        for (let d = 1; d <= far; d += 0.5) {
          const b = ctx.block(v.add(start, v.scale(fwd, d)));
          if (b && !b.isAir && !b.isLiquid) { far = d - 0.5; break; }
        }
        ctx.sound("item.trident.throw", start, { volume: 0.8, pitch: 0.8 });
        const axe = ctx.model("axe", start, { dir: fwd });
        for (let t = 0; t <= 16; t++) ctx.later(t, () => {
          const going = t <= 8, home = v.up(ctx.player.location, 1.2);
          const tip = v.add(start, v.scale(fwd, far));
          const pos = going ? v.add(start, v.scale(fwd, far * Math.sin(t / 8 * Math.PI / 2)))
            : v.add(home, v.scale(v.sub(tip, home), Math.cos((t - 8) / 8 * Math.PI / 2)));
          ctx.glow(pos, "steel", { which: "trail", size: 0.1, life: 0.35 });
          const seen = going ? out : back;
          for (const e of ctx.mobsNear(v.up(pos, -1), 1.4)) {
            if (seen.has(e.id)) continue;
            seen.add(e.id);
            ctx.apply(e, { damage: 5, knock: 0.4 }, going ? fwd : v.scale(fwd, -1), "steel");
            if (going && out.size === 1) ctx.forkFrom(e, fwd, 5, "steel");
            l.land(ctx.hitEntity(e));
          }
          if (t % 4 === 0) ctx.sound("item.trident.riptide_1", pos, { volume: 0.25, pitch: 1.6 });
          axe?.move(pos, fwd);
          if (t === 16) { axe?.remove(); l.done(); }
        });
        return l.promise;
      },
    },
  },
};
