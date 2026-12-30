// Runebound Barbarian: the hill comes along.
export default {
  id: "rockslide",
  type: "spell",
  kind: "active",
  cls: "barbarian",
  only: "axe",
  shapes: ["area"], does: ["damage", "hits", "reach"], noRunes: ["linger", "pull"],   // which runes work on it (engine/runes.js)
  name: "Rockslide",
  description: "Hit the ground so hard that boulders come loose and roll over everything in front of you.",
  level: 29,
  cost: 35,
  icon: { art16: true, glyph: [], colors: ["#94612f", "#55a036"] },   // drawn with the bedrock-mob skill (scroll_icons_batch6)
  recipe: ["minecraft:paper", "minecraft:cobblestone", "minecraft:dirt", "minecraft:stone"],
  stats: [{ icon: "damage", value: "5", caption: "boulders" }, { icon: "damage", value: "2.5 hearts", caption: "each" }, { icon: "reach", value: "12 blocks", caption: "reach" }],
  tools: {
    axe: {
      text: "5 boulders roll 12 blocks ahead, side by side and one after the other, up and down steps. Each one takes 2.5 hearts from every mob it rolls over and pushes it along. A mob right in the middle gets three of them.",
      cast(ctx) {
        const { v } = ctx, dir = ctx.flatDir, side = { x: -dir.z, y: 0, z: dir.x }, far = ctx.reach(12), sure = ctx.sure(), l = ctx.landLater(), from = ctx.fromImpact ? v.add(ctx.center, v.scale(dir, -1.5)) : ctx.here;
        ctx.slash("earth", "slam", 3); ctx.shake(0.3, 0.5);
        ctx.sound("random.explode", from, { volume: 0.5, pitch: 0.6 }); ctx.sound("dig.stone", from, { volume: 1, pitch: 0.5 });
        [0, 0.8, -0.8, 1.9, -1.9].forEach((x, k) => ctx.later(1 + k * 4, () => {
          let pos = ctx.groundAt(v.add(v.add(from, v.scale(side, x)), v.scale(dir, 0.8)));
          const box = ctx.model("boulder", v.up(pos, 0.55), { dir, scale: k < 3 ? 1.1 : 0.85 }), met = new Set();
          ctx.debris(pos, "earth", { count: 10, speed: 4 });
          let gone = 0;
          const roll = () => {
            const next = v.add(pos, v.scale(dir, 0.6)), g = ctx.groundAt(v.up(next, 1.2));
            if (gone >= far - 1.4 || g.y - pos.y > 1.1 || ctx.wallAt(v.up(g, 0.6))) { box?.remove(); ctx.sound("dig.stone", pos, { volume: 1, pitch: 0.7 }); if (k === 4) l.done(); return; }
            gone += 0.6; pos = { ...next, y: Math.max(g.y, pos.y - 0.6) };
            box?.move(v.up(pos, 0.55), dir);
            const n = Math.round(gone / 0.6);
            if (n % 3 === 0) ctx.smoke(v.up(pos, 0.2), "earth", { count: 3, speed: 0.8, size: 0.3, radius: 0.4, color: [0.55, 0.46, 0.34] });
            if (n % 6 === 1) ctx.sound("dig.gravel", pos, { volume: 0.9, pitch: 0.6 });
            for (const e of ctx.mobsNear(pos, 1.25)) {
              if (met.has(e.id)) continue;
              met.add(e.id); sure.apply(e, { damage: 5, knock: 0.45, up: 0.15 }, dir, "earth"); l.land(ctx.hitEntity(e));
              ctx.debris(v.up(e.location, 0.6), "earth", { count: 8, speed: 4 }); ctx.sound("mob.irongolem.hit", pos, { volume: 0.6, pitch: 0.7 });
            }
            ctx.later(1, roll);
          };
          roll();
        }));
        return l.promise;
      },
    },
  },
};
