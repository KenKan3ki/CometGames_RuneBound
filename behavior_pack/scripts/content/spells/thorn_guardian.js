// Runebound Summoner (0.14.0): John's Thorn Guardian. A found scroll (see engine/summon_loot.js), not crafted.
import { summonFx } from "./summon_wolf.js";
import { spotNear } from "../../engine/summons.js";
export default {
  id: "thorn_guardian",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["summon"], does: ["minion"],   // which runes work on it (engine/runes.js)
  element: "nature",
  name: "Summon Thorn Guardian",
  description: "Calls a Thorn Guardian, an old tree knight with a rose shield and a club. It is slow and tough, and its hits hold mobs in place.",
  level: 15,
  cost: 35,
  found: true,
  icon: { art16: true, glyph: [], colors: ["#6e4626", "#55c94f"] },
  stats: [{ icon: "heal", value: "25 hearts", caption: "health" }, { icon: "damage", value: "3 hearts", caption: "damage" }, { icon: "time", value: "2 sec", caption: "rooted" }],
  minion: "mcrpg:thorn_guardian",   // cost = what it locks: `bound` in MINIONS, engine/summons.js
  tools: {
    staff: {
      text: "The guardian starts with 25 hearts and can't be knocked back. It hits for 3 hearts, with its shield and club in turn, and each hit roots the mob in place for 2 seconds. It grows stronger as you level up. The 35 mana it costs stays locked while it lives.",
      cast(ctx) {
        const e = ctx.summon("mcrpg:thorn_guardian", spotNear(ctx.player, 3));
        if (!e) return;
        const at = e.location;
        summonFx(ctx, at, "nature", "dig.grass", 0.6);
        // John's summon animation: the shield plants at 0.52 s, the club lands at 0.90 s, the thud at 2.10 s
        ctx.later(10, () => ctx.sound("dig.wood", at, { volume: 1, pitch: 0.6 }));
        ctx.later(18, () => ctx.sound("dig.wood", at, { volume: 1, pitch: 0.5 }));
        ctx.later(42, () => ctx.sound("mob.irongolem.hit", at, { volume: 0.8, pitch: 0.8 }));
        return { point: ctx.v.up(at, 1) };
      },
    },
  },
};
