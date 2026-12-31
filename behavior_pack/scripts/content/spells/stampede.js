// Runebound Vanguard: out of the way, or along for the ride.
export default {
  id: "stampede",
  type: "spell",
  kind: "active",
  cls: "vanguard",
  only: "mace",
  shapes: ["move", "area"], does: ["damage", "hits", "reach"], noRunes: ["pull", "force"],   // which runes work on it (engine/runes.js)
  name: "Stampede",
  description: "Lower your head and charge. Every mob in your way comes with you, and a wall at the end is bad news for them.",
  level: 38,
  cost: 45,
  twinDelay: 30,
  noSplit: true,
  icon: { art16: true, glyph: [], colors: ["#7c7f8a", "#1e4f96"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:leather", "minecraft:goat_horn"],
  stats: [{ icon: "damage", value: "3.5 hearts", caption: "damage" }, { icon: "damage", value: "+3 hearts", caption: "at a wall" }, { icon: "reach", value: "12 blocks", caption: "far" }],
  tools: {
    mace: {
      text: "You charge 12 blocks and carry along every mob you run into: 3.5 hearts, and 3 hearts more if they end up against a wall.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, dir = ctx.flatDir, met = new Map(), sure = ctx.sure(), l = ctx.landLater(), far = 12 * (ctx.mod.rangeMult ?? 1), start = { ...p.location }, ticks = 14;
        ctx.sound("mob.goat.prepare_ram", start, { volume: 1, pitch: 0.8 }); ctx.sound("mob.hoglin.angry", start, { volume: 0.7, pitch: 0.7 });
        let over = false;
        const wallAt = (e) => ctx.wall(1.6, v.up(e.location, 0.8), dir);
        const crash = () => {
          if (over) return;
          over = true;
          for (const e of met.values()) if (e.isValid && wallAt(e)) { sure.apply(e, { damage: 6 }, v.scale(dir, -1), "earth"); ctx.debris(v.up(e.location, 1), "earth", { count: 16, speed: 5, size: 0.1 }); ctx.sound("mob.goat.ram_impact", e.location, { volume: 1, pitch: 0.8 }); ctx.shake(0.25, 0.25); }
          l.done();
        };
        for (let t = 0; t <= ticks; t++) ctx.later(t + 1, () => {
          if (over) return;
          const me = p.location;
          if (t % 3 === 0 && t < ticks) ctx.push(p, v.scale(dir, 1.35 * far / 12), 0.05);
          ctx.smoke(v.up(me, 0.1), "earth", { count: 4, speed: 1.6, size: 0.24, radius: 0.5, color: [0.6, 0.55, 0.45] });
          for (const s of [-1, 1]) ctx.streak(v.add(v.up(me, 1.2), v.scale(dir, 0.6)), v.add(v.add(v.up(me, 1.5), v.scale(dir, 1.3)), v.scale(v.rotY(dir, 90), s * 0.6)), "steel", { step: 0.2, size: 0.17, life: 0.15 });   // two horns in front of you
          if (t % 4 === 0) ctx.sound("mob.ravager.step", me, { volume: 0.7, pitch: 0.9 });
          for (const e of ctx.mobsNear(v.add(me, v.scale(dir, 0.8)), 2)) {
            if (met.has(e.id)) continue;
            met.set(e.id, e);
            ctx.apply(e, { damage: 7 }, dir, "steel");
            ctx.sound("mob.goat.ram_impact", e.location, { volume: 0.7, pitch: 1 });
            l.land(ctx.hitEntity(e));
          }
          if (t % 3 === 0 && t < ticks) for (const e of met.values()) if (e.isValid && !ctx.isBoss(e)) ctx.push(e, v.scale(dir, 1.45 * far / 12), 0.08);
          if (t > 3 && met.size && [...met.values()].some((e) => e.isValid && wallAt(e))) crash();
          if (t === ticks) crash();
        });
        return l.promise;
      },
    },
  },
};
