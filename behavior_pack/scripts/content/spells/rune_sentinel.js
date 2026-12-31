// Runebound Summoner (0.14.0): John's Rune Sentinel. A found scroll (see engine/summon_loot.js), not crafted.
import { summonFx } from "./summon_wolf.js";
import { spotNear } from "../../engine/summons.js";
export default {
  id: "rune_sentinel",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["summon"], does: ["minion"],   // which runes work on it (engine/runes.js)
  element: "shadow",
  name: "Summon Rune Sentinel",
  description: "Raises a Rune Sentinel, a deepslate tower with a soul eye. It never moves and shoots bolts at mobs from far away.",
  level: 20,
  cost: 30,
  found: true,
  icon: { art16: true, glyph: [], colors: ["#423f4c", "#36dcd8"] },
  stats: [{ icon: "heal", value: "18 hearts", caption: "health" }, { icon: "damage", value: "3.5 hearts", caption: "damage" }, { icon: "reach", value: "16 blocks", caption: "reach" }, { icon: "time", value: "2.7 sec", caption: "a shot" }],
  minion: "mcrpg:rune_sentinel",   // cost = what it locks: `bound` in MINIONS, engine/summons.js
  tools: {
    staff: {
      text: "The sentinel starts with 18 hearts and never moves or gets knocked back. Every 2.7 seconds it shoots a bolt at a mob up to 16 blocks away for 3.5 hearts. It grows stronger as you level up. It fades if you go more than 32 blocks from it. The 30 mana it costs stays locked while it lives.",
      cast(ctx) {
        const e = ctx.summon("mcrpg:rune_sentinel", spotNear(ctx.player, 3));
        if (!e) return;
        const at = e.location;
        summonFx(ctx, at, "shadow", "beacon.activate", 1.2);
        // John's summon animation: the stones lock on from 0.56 s to 1.33 s and the eye opens at 1.66 s
        for (const t of [11, 17, 22, 27]) ctx.later(t, () => ctx.sound("dig.stone", at, { volume: 0.8, pitch: 1.2 }));
        ctx.later(33, () => ctx.sound("beacon.power", at, { volume: 0.8, pitch: 1.4 }));
        return { point: ctx.v.up(at, 1.5) };
      },
    },
  },
};
