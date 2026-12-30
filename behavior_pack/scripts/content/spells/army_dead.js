// Runebound Necromancer, a big skill for any trigger (0.24.1: it used to go only on Hold). The dead around you rise.
export default {
  id: "army_dead",
  type: "spell",
  kind: "active",
  cls: "necromancer",
  only: "scythe",
  shapes: ["summon"], does: ["minion"], noRunes: ["pack"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Army of the Dead",
  description: "The mobs that died near you get back up as what they were and fight for you. Good on Hold right-click.",
  level: 8,
  cost: 8,
  icon: { art16: true, glyph: [], colors: ["#e0d3b4", "#58d2cc"] },
  recipe: ["minecraft:paper", "minecraft:bone_block", "minecraft:soul_sand"],
  stats: [{ icon: "heal", value: "4 mobs", caption: "at most" }, { icon: "time", value: "60 sec", caption: "lasts" }, { icon: "area", value: "16 blocks", caption: "area" }],
  risen: 1,
  tools: {
    scythe: {
      text: "Raises up to 4 mobs that died within 16 blocks in the last 30 seconds. If none did, 2 risen zombies climb out of the ground around you. Each one fights for 60 seconds. They grow stronger as you level up. You keep 3 risen at most (4 from level 10), so the oldest crumble first.",
      cast(ctx) {
        const { v, player } = ctx;
        let spots = ctx.deathsNear(16).slice(0, 4).map((d) => ({ d, at: d.loc, type: ctx.formOf(d.typeId) }));
        if (!spots.length) spots = [0, 1].map((k) => {
          const a = (player.getRotation().y + (k ? 60 : -60)) * Math.PI / 180;
          return { at: { x: player.location.x - Math.sin(a) * 2, y: player.location.y, z: player.location.z + Math.cos(a) * 2 }, type: "mcrpg:risen_zombie" };
        });
        ctx.wave(v.up(player.location, 0.1), "shadow", { radius: 0.5, count: 40, speed: 4, size: 0.16, life: 0.6 });
        ctx.sound("mob.wither.spawn", player.location, { volume: 0.5, pitch: 1.4 });
        spots.forEach((s, k) => ctx.later(4 + k * 6, () => {
          const e = ctx.raise(s.type, s.at, { eager: true });
          if (!e) return;
          if (s.d) ctx.useDeath(s.d);
          ctx.rise(s.at, "shadow", { count: 20, radius: 0.6, size: 0.14, life: 1 });
          ctx.sound("mob.zombie.unfect", s.at, { volume: 0.8, pitch: 0.7 + k * 0.1 });
        }));
        return { point: v.up(player.location, 1) };
      },
    },
  },
};
