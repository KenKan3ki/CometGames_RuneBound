// Runebound Bard: louder than their arrows.
export default {
  id: "wall_of_sound",
  type: "spell",
  kind: "hybrid",
  cls: "bard",
  only: "instrument",
  shapes: ["area", "aid"], does: ["hits", "radius", "lasts"], noRunes: ["linger", "force", "pull"],   // which runes work on it (engine/runes.js)
  subAt: "you",
  element: "arcane",
  name: "Wall of Sound",
  description: "Play one note and don't let it go. The sound stands in front of you like a wall. Shots break on it, and mobs can't walk through.",
  level: 44,
  cost: 50,
  charge: 6,
  canCast: (ctx) => (ctx.pressed || !ctx.running("wall_of_sound") ? undefined : "~still up"),
  icon: { art16: true, glyph: [], colors: ["#2aaab4", "#8df0ee"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:note_block", "minecraft:string", "minecraft:copper_ingot"],
  stats: [{ icon: "time", value: "8 sec", caption: "lasts" }, { icon: "area", value: "5 blocks", caption: "in front" }],
  tools: {
    instrument: {
      text: "For 8 seconds, arrows, fireballs and other shots that come within 5 blocks of the front of you stop dead, and mobs there are pushed back twice a second. It turns with you. Your back is open. A very fast shot from up close can still slip through.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, r = ctx.area(5), end = ctx.lasts(160), teal = [0.25, 0.85, 0.85];
        const look = () => v.flat(p.getViewDirection()), front = (at) => { const d = v.sub(at, p.location); return Math.hypot(d.x, d.z) < 0.6 || v.dot(v.flat(d), look()) > 0.15; };
        ctx.during("wall_of_sound", end, 1, (k) => {
          const me = p.location, d = look();
          if (k % 4 === 0) for (let j = -4; j <= 4; j++) { const q = v.add(me, v.scale(v.rotY(d, j * 15), 2.4)), tall = 1 + Math.abs(Math.sin(k * 0.21 + j * 1.3)) * 1.7; for (let y = 0.2; y < tall; y += 0.34) ctx.glow(v.up(q, y), "arcane", { size: 0.27, life: 0.24, color: teal }); }   // bars that jump to the music
          for (const s of ctx.shotsNear(v.up(me, 1), r)) {
            if (!front(s.e.location)) continue;
            const at = { ...s.e.location };
            if (!ctx.stopShot(s)) continue;
            ctx.wave(at, "arcane", { radius: 0.15, count: 16, speed: 3, size: 0.17, life: 0.35, color: teal }); ctx.burst(at, "steel", { count: 7, speed: 1.5, size: 0.1, gravity: -8 }); ctx.sound("note.bass", at, { volume: 1, pitch: 0.6 });
          }
          if (k % 10) return;
          if (k % 20 === 0) ctx.sound("note.didgeridoo", me, { volume: 0.8, pitch: 0.6 + (k % 40) / 100 });
          for (const e of ctx.mobsNear(me, r)) { if (!front(e.location)) continue; const away = v.sub(e.location, me); if (k % 20 === 0) ctx.apply(e, {}, away, "arcane"); ctx.push(e, v.scale(Math.hypot(away.x, away.z) > 0.2 ? v.flat(away) : d, 0.85), 0.14); }
        });
        ctx.sound("note.bass", p.location, { volume: 1, pitch: 0.5 }); ctx.sound("mob.warden.sonic_charge", p.location, { volume: 0.4, pitch: 1.6 });
        ctx.notify("§bWall of Sound", 30);
        return ctx.hitEntity(ctx.inFront(r, 0.15)[0]) ?? { point: v.up(p.location, 1) };
      },
    },
  },
};
