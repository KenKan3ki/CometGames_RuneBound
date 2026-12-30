// Runebound Fighter: the combo ender. Bind it to "Hit a mob": it fires on the third hit of a combo (hits less
// than 2 seconds apart; events/melee.js counts them) and starts the count again. Other hits pass by quietly, for free.
import { bonusOf } from "../../engine/armor_sets.js";
import { st } from "../../engine/state.js";

export default {
  id: "finisher",
  type: "spell",
  cls: "fighter",
  only: "sword",
  shapes: ["strike"], does: ["damage", "hits", "reach"],   // which runes work on it (engine/runes.js)
  name: "Finisher",
  description: "Every third hit in a row ends with a heavy extra slash. Put it on Hit a mob.",
  level: 4,          // the class level that unlocks it (the scroll is given then; it can also be crafted)
  cost: 1,
  icon: { glyph: ["#......#", ".#....#.", "..#++#..", "...++...", "...++...", "..#++#..", ".#....#.", "#......#"], colors: ["#c92a2a", "#ffe3e3"] },
  recipe: ["minecraft:paper", "minecraft:iron_ingot", "minecraft:bone"],
  canCast: (ctx) => (st(ctx.player).combo >= 3 ? undefined : "~waiting for the third hit"),
  stats: [{ icon: "damage", value: "4.5 hearts", caption: "3rd hit" }],
  tools: {
    sword: {
      text: "Land 3 hits in a row, each less than 2 seconds apart. On the third one, the mob takes an extra slash of about 4.5 hearts and is pushed back. Then the count starts over.",
      cast(ctx) {
        const { v } = ctx;
        st(ctx.player).combo = 0;   // the combo starts again
        ctx.jobXp(3);                // a finisher is the Fighter's job in a fight
        const e = ctx.nearestInFront(ctx.reach(4.5), 0.4) ?? ctx.mobsNear(ctx.player.location, 3)[0];
        ctx.slash("steel", "x", 3);
        ctx.sound("random.anvil_land", ctx.player.location, { volume: 0.35, pitch: 1.6 });
        if (!e) return undefined;
        ctx.apply(e, { damage: 7 * bonusOf(ctx.player, "fighter", "finisher", 1), knock: 0.8, up: 0.2 }, ctx.flatDir, "steel");
        ctx.burst(v.up(e.location, 1), "steel", { count: 14, speed: 4, size: 0.14 });
        ctx.shake(0.12, 0.15);
        return ctx.hitEntity(e);
      },
    },
  },
};
