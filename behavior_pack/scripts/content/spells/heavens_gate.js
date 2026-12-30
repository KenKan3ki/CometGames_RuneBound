// Runebound Cleric: it opens for some, and not for others.
export default {
  id: "heavens_gate",
  type: "spell",
  kind: "active",
  cls: "cleric",
  only: "sceptre",
  shapes: ["area", "aid"], does: ["damage", "heal", "hits", "radius"], noRunes: ["linger", "pull", "twin"],   // Twin would cost more than the whole bar; which runes work on it (engine/runes.js)
  element: "holy",
  name: "Heaven's Gate",
  description: "A gate of light opens where you stand. What comes out of it heals your party, and burns everything else.",
  level: 50,
  cost: 66,
  icon: { art16: true, glyph: [], colors: ["#fffdf4", "#ffd64f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:gold_block", "minecraft:quartz", "minecraft:glowstone_dust"],
  stats: [{ icon: "heal", value: "1 heart", caption: "a second" }, { icon: "damage", value: "2 hearts", caption: "a second" }, { icon: "time", value: "10 sec", caption: "lasts" }, { icon: "area", value: "8 blocks", caption: "area" }],
  tools: {
    sceptre: {
      text: "The light stays for 10 seconds, 8 blocks around the spot where you stood. You and your party in it heal 1 heart a second. Mobs in it take 2 hearts a second, or 4 hearts if they're undead.",
      cast(ctx) {
        const { v } = ctx, at = { ...ctx.here }, dir = ctx.flatDir, side = v.rotY(dir, 90), base = v.add(at, v.scale(dir, -2.2)), first = ctx.mobsNear(at, ctx.area(8))[0];
        const arch = []; for (const s of [-1, 1]) for (let y = 0.2; y <= 3; y += 0.4) arch.push([s * 1.5, y]);
        for (let j = 0; j <= 8; j++) { const a = Math.PI * j / 8; arch.push([Math.cos(a) * 1.5, 3 + Math.sin(a) * 1.4]); }
        for (let t = 0; t < 200; t += 10) ctx.later(t + 1, () => {   // the gate behind you, light pouring out
          for (const [x, y] of arch) ctx.glow(v.add(v.up(base, y), v.scale(side, x)), "gold", { size: 0.36, life: 0.6 });
          for (let j = 0; j < 8; j++) { const x = (j % 4) * 0.7 - 1.05, y = 0.4 + (j % 3) * 1.1; ctx.streak(v.add(v.up(base, y), v.scale(side, x)), v.add(v.add(v.up(base, y * 0.5), v.scale(side, x * 2.2)), v.scale(dir, 3)), "holy", { step: 0.7, size: 0.22, life: 0.45, color: [1, 0.97, 0.8] }); }
        });
        ctx.sound("beacon.activate", at, { volume: 1, pitch: 0.8 }); ctx.sound("note.bell", at, { volume: 1, pitch: 0.7 }); ctx.later(8, () => ctx.sound("note.bell", at, { volume: 1, pitch: 1.05 })); ctx.later(16, () => ctx.sound("note.bell", at, { volume: 1, pitch: 1.4 }));
        ctx.shake(0.12, 0.5);
        ctx.zone(at, { radius: 8, seconds: 10, every: 20, element: "holy", hits: { damage: 4 },
          allies: (c, p) => { c.heal(p, 2); c.rise(p.location, "holy", { count: 6, radius: 0.4, size: 0.14, life: 0.8 }); },
          look: (c, q, r) => { c.wave(v.up(q, 0.12), "gold", { radius: r * 0.96, count: 46, speed: 0.05, size: 0.18, life: 1.05 }); c.rise(q, "holy", { count: 14, radius: r * 0.8, size: 0.16, life: 1 }); } });
        return ctx.hitEntity(first) ?? { point: v.up(at, 1) };
      },
    },
  },
};
