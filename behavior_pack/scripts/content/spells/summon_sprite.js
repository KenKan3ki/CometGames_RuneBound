// Runebound Summoner (0.14.0): John's Frost Sprite. A found scroll (see engine/summon_loot.js), not crafted.
import { summonFx } from "./summon_wolf.js";
export default {
  id: "summon_sprite",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["summon"], does: ["minion"],   // which runes work on it (engine/runes.js)
  element: "frost",
  name: "Summon Frost Sprite",
  description: "Calls a Frost Sprite, an ice moth that hatches from a frozen cocoon. It flies near you and shoots ice shards that slow mobs.",
  level: 12,
  cost: 20,
  found: true,
  icon: { art16: true, glyph: [], colors: ["#5f93d8", "#c4e2ff"] },
  stats: [{ icon: "heal", value: "14 hearts", caption: "health" }, { icon: "damage", value: "3.5 hearts", caption: "damage" }, { icon: "reach", value: "12 blocks", caption: "reach" }, { icon: "time", value: "2.3 sec", caption: "a shot" }],
  minion: "mcrpg:frost_sprite",   // cost = what it locks: `bound` in MINIONS, engine/summons.js
  tools: {
    staff: {
      text: "The sprite starts with 14 hearts and flies. Every 2.3 seconds it shoots an ice shard at a mob up to 12 blocks away: 3.5 hearts and Slowness II for 3 seconds. It grows stronger as you level up. The 20 mana it costs stays locked while it lives.",
      cast(ctx) {
        const at = ctx.v.up(ctx.mod.sub ? ctx.here : ctx.player.location, 1.5);
        const e = ctx.summon("mcrpg:frost_sprite", at);
        if (!e) return;
        summonFx(ctx, at, "frost", "random.glass", 1.2);
        // John's hatch: the ice opens at 0.96 s and the wings spread at 1.4 s
        ctx.later(19, () => ctx.sound("random.glass", at, { volume: 1, pitch: 0.9 }));
        ctx.later(28, () => ctx.sound("mob.phantom.flap", at, { volume: 0.7, pitch: 1.6 }));
        return { point: at };
      },
    },
  },
};
