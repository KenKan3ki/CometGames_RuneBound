// Runebound Necromancer: everyone's invited.
export default {
  id: "night_of_the_dead",
  type: "spell",
  kind: "active",
  cls: "necromancer",
  only: "scythe",
  shapes: ["summon"], does: ["minion"], noRunes: ["pack", "lasting"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Night of the Dead",
  description: "Ring the bell over their graves. Everything that died near you gets up again and fights at your side until the night is over.",
  level: 50,
  cost: 13,
  icon: { art16: true, glyph: [], colors: ["#e0d3b4", "#2b1d3f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch5)
  recipe: ["minecraft:paper", "minecraft:bone_block", "minecraft:soul_sand", "minecraft:soul_lantern"],
  stats: [{ icon: "heal", value: "8 mobs", caption: "at most" }, { icon: "time", value: "30 sec", caption: "lasts" }, { icon: "area", value: "24 blocks", caption: "area" }],
  risen: 1,
  tools: {
    scythe: {
      text: "Raises up to 8 mobs that died within 24 blocks in the last minute, as what they were. If fewer than 4 did, risen zombies climb out of the ground to make it 4. They fight for 30 seconds, and they come on top of the risen you already have.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, me = { ...p.location };
        const spots = ctx.deathsNear(24, 1200).slice(0, 8).map((d) => ({ d, at: d.loc, type: ctx.formOf(d.typeId) })), dug = Math.max(0, 4 - spots.length);
        for (let k = 0; k < dug; k++) { const a = k * Math.PI * 2 / dug + 0.7; spots.push({ at: ctx.groundAt(v.add(me, { x: Math.cos(a) * 2.6, y: 1, z: Math.sin(a) * 2.6 })), type: "mcrpg:risen_zombie" }); }
        ctx.sound("note.bell", me, { volume: 1, pitch: 0.5 }); ctx.later(14, () => ctx.sound("note.bell", me, { volume: 1, pitch: 0.5 })); ctx.sound("mob.wither.spawn", me, { volume: 0.4, pitch: 0.8 });
        for (let t = 0; t < 60; t += 10) ctx.later(t + 1, () => { const c = v.add(me, { x: 0, y: 7, z: 0 }); for (let j = 0; j < 12; j++) { const a = j * Math.PI / 6; ctx.glow(v.add(c, { x: Math.cos(a) * 1.1, y: Math.sin(a) * 1.1, z: 0 }), "steel", { size: 0.7, life: 0.6, color: [0.85, 0.88, 0.8] }); } ctx.glow(c, "steel", { size: 1.6, life: 0.6, color: [0.85, 0.88, 0.8] }); ctx.smoke(v.up(me, 0.2), "shadow", { count: 10, speed: 0.6, size: 0.5, radius: 5, life: 1, color: [0.3, 0.4, 0.4] }); });   // a pale moon, and fog on the ground
        spots.forEach((s, k) => ctx.later(8 + k * 5, () => {
          if (s.d) ctx.useDeath(s.d);
          if (!ctx.raiseExtra(s.type, s.at, 600)) return;
          ctx.debris(v.up(s.at, 0.1), "earth", { count: 12, speed: 4, size: 0.1 }); ctx.rise(s.at, "void", { count: 18, radius: 0.6, size: 0.17, life: 1.1 });
          ctx.sound("mob.zombie.unfect", s.at, { volume: 0.7, pitch: 0.6 + (k % 4) * 0.12 }); ctx.sound("dig.gravel", s.at, { volume: 1, pitch: 0.7 });
        }));
        ctx.shake(0.15, 0.6);
        ctx.notify(`§3${spots.length} of the dead rise`, 45);
        return { point: v.up(me, 1) };
      },
    },
  },
};
