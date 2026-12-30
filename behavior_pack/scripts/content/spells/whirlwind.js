// Runebound Fighter: hit everything around you. Swaps in for Cleave. (With a Fire imbue seal it will become the
// fire tornado; imbue seals come in build phase 4.)
export default {
  id: "whirlwind",
  type: "spell",
  kind: "hybrid",
  cls: "fighter",
  only: "sword",
  shapes: ["strike", "area"], does: ["damage", "hits", "radius"],   // which runes work on it (engine/runes.js)
  name: "Whirlwind",
  description: "Spin around and hit every mob near you. Good on Crouch + right-click, in place of Cleave.",
  level: 8,          // the class level that unlocks it (the scroll is given then; it can also be crafted)
  cost: 2,
  charge: 5,
  icon: { glyph: ["..####..", ".#....#.", "#..++..#", "#.+..+.#", "#.+..+.#", "#..++..#", ".#....#.", "..####.."], colors: ["#495057", "#dee2e6"] },
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:string", "minecraft:feather"],
  stats: [{ icon: "damage", value: "3 hearts", caption: "damage" }, { icon: "area", value: "3.5 blocks", caption: "area" }],
  tools: {
    sword: {
      text: "Every mob within 3.5 blocks around you takes about 3 hearts and is pushed away.",
      cast(ctx) {
        const { v } = ctx, me = ctx.here, r = 3.5 * (ctx.mod.areaMult ?? 1);
        ctx.slash("steel", "spin", r);
        ctx.later(3, () => ctx.slash("steel", "spin", r * 0.8));
        ctx.sound("item.spear.attack_miss", me, { volume: 1, pitch: 0.9 });
        let first;
        for (const e of ctx.mobsNear(me, r)) {
          ctx.apply(e, { damage: 5, knock: 0.7, up: 0.1 }, v.sub(e.location, me), "steel");
          first ??= e;
        }
        return ctx.hitEntity(first);
      },
    },
  },
};
