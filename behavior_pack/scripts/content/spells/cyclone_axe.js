// Runebound Barbarian: you spin, and everything near you pays.
export default {
  id: "cyclone_axe",
  type: "spell",
  kind: "active",
  cls: "barbarian",
  only: "axe",
  shapes: ["area"], does: ["damage", "hits", "radius", "lasts"], noRunes: ["linger"],   // which runes work on it (engine/runes.js)
  name: "Cyclone Axe",
  description: "Hold your axe out and spin. You can keep walking while you do it. Using it again keeps you spinning longer.",
  level: 21,
  cost: 30,
  canCast: (ctx) => (ctx.pressed || !ctx.running("cyclone") ? undefined : "~still spinning"),
  icon: { art16: true, glyph: [], colors: ["#8b9199", "#d4372f"] },   // drawn with the bedrock-mob skill (scroll_icons_batch2)
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:iron_ingot", "minecraft:feather"],
  stats: [{ icon: "damage", value: "1.5 hearts", caption: "each turn" }, { icon: "damage", value: "twice", caption: "a second" }, { icon: "time", value: "3 sec", caption: "lasts" }, { icon: "area", value: "3.5 blocks", caption: "area" }],
  tools: {
    axe: {
      text: "For 3 seconds, mobs within 3.5 blocks of you take 1.5 hearts twice a second.",
      cast(ctx) {
        const { v } = ctx, r = ctx.area(3.5), hit = ctx.ticking(), first = ctx.mobsNear(ctx.here, r)[0];
        ctx.during("cyclone", ctx.lasts(60), 10, (k) => {
          const me = ctx.player.location;
          ctx.slash("steel", "spin", r);
          for (let a = 0; a < 6; a++) ctx.later(a, () => { const w = a * 1.05 + k; ctx.glow(v.add(ctx.player.location, { x: Math.cos(w) * r * 0.9, y: 1, z: Math.sin(w) * r * 0.9 }), "steel", { size: 0.32, life: 0.2 }); });   // the axe head
          if (k % 2 === 0) ctx.smoke(v.up(me, 0.1), "earth", { count: 5, speed: 2, size: 0.2, radius: 1.2, color: [0.6, 0.55, 0.45] });
          ctx.sound("item.spear.attack_miss", me, { volume: 0.9, pitch: 0.65 + (k % 2) * 0.1 });
          for (const e of ctx.mobsNear(me, r)) { hit.apply(e, { damage: 3, knock: 0.12 }, v.sub(e.location, me), "steel"); ctx.burst(v.up(e.location, 1), "steel", { count: 5, speed: 3, size: 0.12 }); }
        });
        return ctx.hitEntity(first) ?? { point: v.up(ctx.player.location, 1) };
      },
    },
  },
};
