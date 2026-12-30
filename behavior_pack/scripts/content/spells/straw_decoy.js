// Runebound Rogue: let them hit the other one.
export default {
  id: "straw_decoy",
  type: "spell",
  kind: "hybrid",
  cls: "rogue",
  only: "dagger",
  shapes: ["area"], does: ["hits", "radius", "lasts"], noRunes: ["linger", "pull"],   // which runes work on it (engine/runes.js)
  name: "Straw Decoy",
  description: "Leave a dummy with your hood where you stand. Mobs run to it and stab the straw, with their backs turned.",
  level: 15,
  cost: 25,
  charge: 4,
  icon: { art16: true, glyph: [], colors: ["#5e2f9e", "#f5b942"] },   // drawn with the bedrock-mob skill (scroll_icons_batch6)
  recipe: ["minecraft:paper", "minecraft:wheat", "minecraft:string"],
  stats: [{ icon: "time", value: "6 sec", caption: "lasts" }, { icon: "area", value: "8 blocks", caption: "area" }],
  tools: {
    dagger: {
      text: "For 6 seconds, mobs within 8 blocks are dragged to the dummy and turn to face it. The ones that stand at it hit straw: their own hits do nothing. Big bosses don't fall for it.",
      cast(ctx) {
        const { v } = ctx, at = ctx.groundAt(ctx.here), r = ctx.area(8), ticks = ctx.lasts(120), met = new Set(), first = ctx.mobsNear(at, r)[0];
        ctx.plant("decoy", "straw_decoy", at, ctx.running("decoy") + ticks, { dir: ctx.flatDir });
        ctx.sound("dig.grass", at, { volume: 1, pitch: 0.8 }); ctx.sound("armor.equip_leather", at, { volume: 1, pitch: 0.8 });
        ctx.smoke(v.up(at, 0.8), "shadow", { count: 14, speed: 1.6, size: 0.4, radius: 0.6, color: [0.3, 0.22, 0.4] });
        ctx.during("decoy", ticks, 4, (k) => {
          if (k % 5 === 0) ctx.wave(v.up(at, 0.15), "gold", { radius: 0.6, count: 14, speed: 1.4, size: 0.1, life: 0.5 });
          for (const e of ctx.mobsNear(at, r)) {
            if (ctx.isBoss(e)) continue;
            const d = v.sub(at, e.location), far = Math.hypot(d.x, d.z);
            if (!met.has(e.id)) { met.add(e.id); ctx.apply(e, {}, v.scale(d, -1), "shadow"); }
            if (far > 1.7) ctx.push(e, v.scale(v.flat(d), Math.min(0.55, 0.2 + far * 0.05)), 0.05);
            else {
              try { e.addEffect("weakness", 12, { amplifier: 255, showParticles: false }); } catch { /* immune */ }
              if (k % 4 === 0) { ctx.debris(v.up(at, 1.1), "gold", { count: 5, speed: 2.5, size: 0.07 }); ctx.sound("dig.grass", at, { volume: 0.7, pitch: 1.2 }); }
            }
            if (far > 0.4 && e.typeId !== "minecraft:player") { try { e.setRotation({ x: 0, y: Math.atan2(-d.x, d.z) * 180 / Math.PI }); } catch { /* can't turn */ } }
          }
        });
        return ctx.hitEntity(first) ?? { point: v.up(at, 1) };
      },
    },
  },
};
