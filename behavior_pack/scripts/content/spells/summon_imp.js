// Runebound Summoner (0.14.0): John's Ember Imp. A found scroll (see engine/summon_loot.js), not crafted.
import { summonFx } from "./summon_wolf.js";
export default {
  id: "summon_imp",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["summon"], does: ["minion"],   // which runes work on it (engine/runes.js)
  element: "fire",
  name: "Summon Ember Imp",
  description: "Calls an Ember Imp out of a ring of fire. It runs after you and throws fireballs that set mobs on fire.",
  level: 10,
  cost: 15,
  found: true,
  icon: { art16: true, glyph: [], colors: ["#b8401a", "#ffd75a"] },   // drawn in tools/summoner_icons.py
  stats: [{ icon: "heal", value: "14 hearts", caption: "health" }, { icon: "damage", value: "3 hearts", caption: "damage" }, { icon: "reach", value: "10 blocks", caption: "reach" }, { icon: "time", value: "2 sec", caption: "a shot" }],
  minion: "mcrpg:ember_imp",   // cost = what it locks: `bound` in MINIONS, engine/summons.js
  tools: {
    staff: {
      text: "The imp starts with 14 hearts and never burns. Every 2 seconds it throws a fireball at a mob up to 10 blocks away: 3 hearts, and the mob catches fire. It grows stronger as you level up. The 15 mana it costs stays locked while it lives.",
      cast(ctx) {
        const e = ctx.summon("mcrpg:ember_imp");
        if (!e) return;
        const at = e.location;
        summonFx(ctx, at, "fire", "mob.blaze.shoot", 1.2);
        // John's summon animation: it bursts out at 0.3 s and lands at 0.78 s
        ctx.later(6, () => ctx.sound("fire.ignite", at, { volume: 1, pitch: 0.8 }));
        ctx.later(16, () => ctx.sound("mob.blaze.hit", at, { volume: 0.6, pitch: 1.6 }));
        return { point: ctx.v.up(at, 0.5) };
      },
    },
  },
};
