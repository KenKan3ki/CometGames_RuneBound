// Runebound Summoner: the oldest oak in the wood gets up. John's model (0.48.0); what it does beside hitting is in engine/beasts.js.
import { summonFx } from "./summon_wolf.js";
import { spotNear } from "../../engine/summons.js";
export default {
  id: "summon_treant",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["summon"], does: ["minion"],   // which runes work on it (engine/runes.js)
  element: "nature",
  name: "Summon Ancient Treant",
  description: "A fist breaks out of the ground, and then the rest of the tree. When it stomps, nothing near it goes anywhere. Good on Hold right-click.",
  level: 41,
  cost: 45,
  icon: { art16: true, glyph: [], colors: ["#94612f", "#55a036"] },   // drawn with the bedrock-mob skill (scroll_icons_batch7)
  recipe: ["minecraft:paper", "minecraft:oak_log", "minecraft:oak_sapling", "minecraft:moss_block"],
  stats: [{ icon: "heal", value: "45 hearts", caption: "health" }, { icon: "damage", value: "5 hearts", caption: "a stomp" }, { icon: "time", value: "2 sec", caption: "held" }, { icon: "area", value: "4 blocks", caption: "area" }],
  minion: "mcrpg:ancient_treant",   // how much mana it locks: MINIONS in engine/summons.js
  tools: {
    staff: {
      text: "The treant starts with 45 hearts and can't be knocked back. Its stomp takes 5 hearts from everything within 4 blocks of it and holds it in place for 2 seconds. It grows stronger as you level up. While it lives, 70 of your mana stays locked.",
      cast(ctx) {
        const e = ctx.summon("mcrpg:ancient_treant", spotNear(ctx.player, 4));
        if (!e) return;
        const at = e.location;
        summonFx(ctx, at, "nature", "dig.wood", 0.4);
        // John's entrance: its fist lands at 0.86 s, and it stands at 2.26 s
        ctx.later(17, () => { ctx.sound("dig.wood", at, { volume: 1, pitch: 0.4 }); ctx.debris(at, "earth", { count: 18, speed: 4 }); if (ctx.near({ location: at }, 8)) ctx.shake(0.15, 0.3); });
        ctx.later(45, () => { ctx.sound("mob.irongolem.hit", at, { volume: 0.8, pitch: 0.5 }); ctx.rise(at, "nature", { count: 24, radius: 1.4, size: 0.15, life: 1.2 }); });
        return { point: ctx.v.up(at, 1) };
      },
    },
  },
};
