// Runebound Cleric: it comes back.
export default {
  id: "holy_hammer",
  type: "spell",
  kind: "active",
  cls: "cleric",
  only: "sceptre",
  shapes: ["shot"], does: ["damage", "hits", "reach"], noRunes: ["pierce", "ricochet"],   // which runes work on it (engine/runes.js)
  element: "holy",
  name: "Holy Hammer",
  description: "Throw a hammer of light. It spins through everything in front of you, and then it comes back to your hand.",
  level: 21,
  cost: 25,
  icon: { art16: true, glyph: [], colors: ["#f5b942", "#fffdf5"] },   // drawn with the bedrock-mob skill (scroll_icons_batch6)
  recipe: ["minecraft:paper", "minecraft:gold_ingot", "minecraft:iron_ingot", "minecraft:glowstone_dust"],
  stats: [{ icon: "damage", value: "2.5 hearts", caption: "going out" }, { icon: "damage", value: "2.5 hearts", caption: "back" }, { icon: "reach", value: "10 blocks", caption: "reach" }],
  tools: {
    sceptre: {
      text: "The hammer flies up to 10 blocks (it stops at walls) and comes back. Every mob it touches takes 2.5 hearts going out, and 2.5 hearts again coming back.",
      cast(ctx) {
        const { v } = ctx, fwd = v.norm(v.flat(ctx.aimed(ctx.reach(10)))), sure = ctx.sure(), l = ctx.landLater(), start = v.up(ctx.here, 1.2);
        const side = { x: -fwd.z, y: 0, z: fwd.x }, seen = [new Set(), new Set()];
        let far = ctx.reach(10);
        for (let d = 1; d <= far; d += 0.5) { const b = ctx.block(v.add(start, v.scale(fwd, d))); if (b && !b.isAir && !b.isLiquid) { far = d - 0.5; break; } }
        const box = ctx.model("holy_hammer", start, { dir: fwd });
        ctx.sound("item.trident.throw", start, { volume: 1, pitch: 0.7 }); ctx.sound("beacon.power", start, { volume: 0.4, pitch: 1.8 });
        let was = start;
        for (let t = 0; t <= 22; t++) ctx.later(t, () => {
          const back = t > 11, u = back ? Math.cos((t - 11) / 11 * Math.PI / 2) : Math.sin(t / 11 * Math.PI / 2), home = back ? v.up(ctx.player.location, 1.2) : start, tip = v.add(start, v.scale(fwd, far));
          const pos = v.add(v.add(home, v.scale(v.sub(tip, home), u)), v.scale(side, Math.sin(t / 22 * Math.PI * 2) * 0.35));   // a slight bend, out on one side and back on the other
          ctx.glow(pos, "holy", { which: "trail", size: 0.16, life: 0.4 });
          if (t % 2 === 0) ctx.glow(pos, "gold", { size: 0.5, life: 0.16 });
          for (let k = 0; k <= 2; k++) for (const e of ctx.mobsNear(v.up(v.add(was, v.scale(v.sub(pos, was), k / 2)), -1), 1.4)) {
            const s = seen[back ? 1 : 0];
            if (s.has(e.id)) continue;
            s.add(e.id); sure.apply(e, { damage: 5, knock: 0.25 }, back ? v.scale(fwd, -1) : fwd, "holy");
            if (!back && s.size === 1) ctx.forkFrom(e, fwd, 5, "holy");
            ctx.burst(v.up(e.location, 1), "holy", { count: 10, speed: 3.5, size: 0.15 }); ctx.sound("random.anvil_land", pos, { volume: 0.35, pitch: 1.5 });
            l.land(ctx.hitEntity(e));
          }
          if (t % 5 === 0) ctx.sound("item.trident.riptide_1", pos, { volume: 0.25, pitch: 1.5 });
          was = pos; box?.move(pos, fwd);
          if (t === 22) { box?.remove(); l.done(); }
        });
        return l.promise;
      },
    },
  },
};
