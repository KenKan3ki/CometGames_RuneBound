// Runebound Summoner: the spider that sews its enemies to it (0.68.0, in the place of the Bog Toad). What it does beside hitting is in engine/beasts.js.
import { summonFx } from "./summon_wolf.js";
import { spotNear } from "../../engine/summons.js";
export default {
  id: "summon_spider",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["summon"], does: ["minion"],   // which runes work on it (engine/runes.js)
  element: "arcane",
  name: "Summon Spindle Spider",
  description: "A tailor with a wheel of red thread on its back comes down on a line of its own. Mobs that keep their distance get reeled in.",
  level: 14,
  cost: 25,
  icon: { art16: true, glyph: [], colors: ["#a81c35", "#d2ab74"] },   // art_scripts/scroll_redesign/pictures/summoner.txt
  recipe: ["minecraft:paper", "minecraft:string", "minecraft:stick", "minecraft:red_dye"],
  stats: [{ icon: "heal", value: "16 hearts", caption: "health" }, { icon: "damage", value: "3 hearts", caption: "damage" }, { icon: "reach", value: "8 blocks", caption: "pulls from" }],
  minion: "mcrpg:spindle_spider",   // cost = what it locks: `bound` in MINIONS, engine/summons.js
  tools: {
    staff: {
      text: "The spider starts with 16 hearts and hits for 3 hearts with its needles. Every 4 seconds its thread pulls in an enemy up to 8 blocks away. It grows stronger as you level up. The 25 mana it costs stays locked while it lives.",
      cast(ctx) {
        const e = ctx.summon("mcrpg:spindle_spider", spotNear(ctx.player, 3));
        if (!e) return;
        const at = e.location;
        summonFx(ctx, at, "arcane", "mob.spider.say", 1.3);
        // its entrance: it snips its thread at 1.24 s and lands at 1.44 s
        ctx.later(25, () => { ctx.sound("mob.sheep.shear", at, { volume: 1, pitch: 1.3 }); });
        ctx.later(29, () => { ctx.sound("mob.spider.step", at, { volume: 1, pitch: 0.8 }); ctx.debris(at, "earth", { count: 8, speed: 2 }); });
        return { point: ctx.v.up(at, 1) };
      },
    },
  },
};
