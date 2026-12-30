// Runebound Bard: the note a warden would play.
export default {
  id: "sonic_boom",
  type: "spell",
  kind: "active",
  cls: "bard",
  only: "instrument",
  shapes: ["shot"], does: ["damage", "hits", "reach"], noRunes: ["pierce", "ricochet"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Sonic Boom",
  description: "One note, as loud as it goes. Walls don't stop it.",
  level: 31,
  cost: 40,
  icon: { art16: true, glyph: [], colors: ["#2aaab4", "#8df0ee"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:sculk"],
  stats: [{ icon: "damage", value: "5 hearts", caption: "damage" }, { icon: "reach", value: "20 blocks", caption: "reach" }],
  tools: {
    instrument: {
      text: "Everything on a line of 20 blocks in front of you takes 5 hearts and is pushed back, also behind walls.",
      cast(ctx) {
        const { v } = ctx, teal = [0.2, 0.85, 0.85], from = v.up(ctx.origin, -0.2), dir = v.norm(ctx.aimed(ctx.reach(20))), hit = [];
        for (let d = 0.8; d <= ctx.reach(20); d += 0.7) for (const e of ctx.mobsNear(v.up(v.add(from, v.scale(dir, d)), -0.9), 1.5)) if (!hit.includes(e)) hit.push(e);
        ctx.sound("mob.warden.sonic_boom", from, { volume: 1, pitch: 1.2 }); ctx.sound("note.bass", from, { volume: 1, pitch: 0.5 });
        const flat = v.flat(dir), side = v.rotY(flat, 90), up = { x: -dir.y * flat.x, y: Math.hypot(dir.x, dir.z) || 0.01, z: -dir.y * flat.z };
        for (let k = 1; k * 1.6 <= ctx.reach(20); k++) ctx.later(Math.floor(k / 3), () => { const c = v.add(from, v.scale(dir, k * 1.6)); for (let j = 0; j < 12; j++) { const a = j * Math.PI / 6; ctx.glow(v.add(c, v.add(v.scale(side, Math.cos(a) * 0.75), v.scale(up, Math.sin(a) * 0.75))), "arcane", { size: 0.2, life: 0.4, color: teal }); } });   // rings of sound
        ctx.shake(0.2, 0.25);
        hit.forEach((e, k) => { ctx.apply(e, { damage: 10, knock: 0.9, up: 0.15, cause: "sonicBoom" }, dir, "arcane"); if (k === 0) ctx.forkFrom(e, dir, 10, "arcane"); });
        return ctx.hitEntity(hit[0]) ?? { point: v.add(from, v.scale(dir, 4)) };
      },
    },
  },
};
