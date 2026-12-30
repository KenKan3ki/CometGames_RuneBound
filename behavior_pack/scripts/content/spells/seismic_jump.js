// Runebound Barbarian: three hops, three quakes.
export default {
  id: "seismic_jump",
  type: "spell",
  kind: "active",
  cls: "barbarian",
  only: "axe",
  shapes: ["move", "area"], does: ["damage", "hits", "radius"],   // which runes work on it (engine/runes.js)
  name: "Seismic Jump",
  description: "Three heavy hops in a row, the way you walk. Each time you come down, the ground jumps too. Stand still and you hop on the spot.",
  level: 33,
  cost: 35,
  twinDelay: 50,
  noSplit: true,
  icon: { art16: true, glyph: [], colors: ["#63352c", "#7c7f8a"] },   // drawn with the bedrock-mob skill (scroll_icons_batch4)
  recipe: ["minecraft:paper", "minecraft:cobblestone", "minecraft:cobblestone", "minecraft:rabbit_foot"],
  stats: [{ icon: "damage", value: "2 hearts", caption: "a landing" }, { icon: "damage", value: "3", caption: "landings" }, { icon: "area", value: "3 blocks", caption: "area" }],
  tools: {
    axe: {
      text: "You hop 3 times. Each landing deals 2 hearts to mobs within 3 blocks and throws them up a little. The hops themselves never hurt you.",
      cast(ctx) {
        const { v } = ctx, p = ctx.player, r = ctx.area(3), l = ctx.landLater(), sure = ctx.sure();
        ctx.softLanding(80);
        const hop = (n) => {
          if (n === 3) { l.done(); return; }
          ctx.push(p, v.scale(ctx.moving({ x: 0, y: 0, z: 0 }), 0.75), 0.5);
          ctx.sound("mob.ravager.step", p.location, { volume: 0.8, pitch: 1.1 });
          let down = false;
          for (let t = 5; t <= 16; t++) ctx.later(t, () => {
            if (down || (t < 16 && !p.isOnGround)) return;
            down = true;
            const at = { ...p.location };
            ctx.debris(v.up(at, 0.1), "earth", { count: 16, speed: 4 + n, size: 0.1 });
            ctx.wave(v.up(at, 0.15), "earth", { radius: 0.4, count: 30, speed: r * 2.2, size: 0.2, life: 0.4 });
            ctx.smoke(v.up(at, 0.1), "earth", { count: 6, speed: 2, size: 0.24, radius: 0.8, color: [0.55, 0.48, 0.4] });
            ctx.sound("mace.smash_ground", at, { volume: 1, pitch: 1.1 - n * 0.15 });
            ctx.shake(0.1 + n * 0.05, 0.2);
            for (const e of ctx.mobsNear(at, r)) { sure.apply(e, { damage: 4, up: 0.3 }, v.sub(e.location, at), "earth"); l.land(ctx.hitEntity(e)); }
            ctx.later(2, () => hop(n + 1));
          });
        };
        hop(0);
        return l.promise;
      },
    },
  },
};
