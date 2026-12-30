// Runebound Vanguard: a banner to stand and fight under.
export default {
  id: "rally_banner",
  type: "spell",
  kind: "active",
  cls: "vanguard",
  only: "mace",
  shapes: ["area", "aid"], does: ["hits", "radius", "lasts"], noRunes: ["linger", "provoke", "grounded", "pull", "force"],   // which runes work on it (engine/runes.js)
  name: "Rally Banner",
  description: "Plant your banner. Your party fights harder to kill near it, and every mob in its shadow wants to tear it down, and you with it.",
  level: 13,
  cost: 30,
  icon: { art16: true, glyph: [], colors: ["#3a78d4", "#f5b942"] },   // drawn with the bedrock-mob skill (scroll_icons_batch6)
  recipe: ["minecraft:paper", "minecraft:blue_wool", "minecraft:stick"],
  stats: [{ icon: "heal", value: "20% less", caption: "damage" }, { icon: "time", value: "12 sec", caption: "lasts" }, { icon: "area", value: "6 blocks", caption: "area" }],
  tools: {
    mace: {
      text: "Stands for 12 seconds. Your party within 6 blocks of it gets Resistance I (20% less damage). Mobs that come within 6 blocks are taunted. Using it again moves the banner and adds its time.",
      cast(ctx) {
        const { v } = ctx, at = ctx.groundAt(v.add(ctx.here, v.scale(ctx.flatDir, 1.2))), r = ctx.area(6), ticks = ctx.lasts(240), called = new Set();
        ctx.plant("banner", "rally_banner", at, ctx.running("banner") + ticks, { dir: v.scale(ctx.flatDir, -1) });
        ctx.sound("item.trident.throw", at, { volume: 0.8, pitch: 0.6 });
        ctx.later(3, () => { ctx.sound("random.anvil_land", at, { volume: 0.5, pitch: 0.7 }); ctx.sound("raid.horn", at, { volume: 0.5, pitch: 1.2 }); ctx.debris(at, "earth", { count: 14, speed: 4 }); ctx.wave(v.up(at, 0.2), "gold", { radius: 0.5, count: 44, speed: r * 2, size: 0.2, life: 0.5 }); });
        ctx.during("banner", ticks, 10, (k) => {
          if (k % 2 === 0) { for (let j = 0; j < 22; j++) { const a = j * Math.PI / 11 + k * 0.05; ctx.glow(ctx.groundAt(v.add(at, { x: Math.cos(a) * r, y: 1, z: Math.sin(a) * r })), "gold", { size: 0.18, life: 1.1 }); } for (const f of ctx.playersNear(at, r)) { try { f.addEffect("resistance", 40, { amplifier: 0 }); } catch { /* gone */ } ctx.rise(f.location, "gold", { count: 3, radius: 0.4, size: 0.1, life: 0.6 }); } }
          for (const e of ctx.mobsNear(at, r)) {
            if (called.has(e.id)) continue;
            called.add(e.id);
            ctx.apply(e, {}, v.sub(e.location, at), "steel"); ctx.taunt(e, 240);
            ctx.burst(v.up(e.location, ctx.headOf(e)), "gold", { count: 6, speed: 1.5, size: 0.12 });
          }
        });
        return ctx.hitEntity(ctx.mobsNear(at, r)[0]) ?? { point: v.up(at, 1) };
      },
    },
  },
};
