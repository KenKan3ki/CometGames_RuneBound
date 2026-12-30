// Runebound Summoner: the toad that fetches its own supper. John's model (0.48.0); what it does beside hitting is in engine/beasts.js.
import { summonFx } from "./summon_wolf.js";
import { spotNear } from "../../engine/summons.js";
export default {
  id: "summon_toad",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["summon"], does: ["minion"],   // which runes work on it (engine/runes.js)
  element: "nature",
  name: "Summon Bog Toad",
  description: "A fat old toad with a pond on its back hops out of the mud. Mobs that keep their distance meet its tongue.",
  level: 14,
  cost: 15,
  icon: { art16: true, glyph: [], colors: ["#7c6a35", "#f0821e"] },   // drawn with the bedrock-mob skill (scroll_icons_batch7)
  recipe: ["minecraft:paper", "minecraft:waterlily", "minecraft:slime_ball"],
  stats: [{ icon: "heal", value: "16 hearts", caption: "health" }, { icon: "damage", value: "3 hearts", caption: "damage" }, { icon: "reach", value: "8 blocks", caption: "pulls from" }],
  minion: "mcrpg:bog_toad",   // how much mana it locks: MINIONS in engine/summons.js
  tools: {
    staff: {
      text: "The toad starts with 16 hearts and hits for 3 hearts with its tongue. Every 4 seconds it pulls in an enemy up to 8 blocks away. It grows stronger as you level up. While it lives, 25 of your mana stays locked.",
      cast(ctx) {
        const e = ctx.summon("mcrpg:bog_toad", spotNear(ctx.player, 3));
        if (!e) return;
        const at = e.location;
        summonFx(ctx, at, "nature", "random.splash", 0.7);
        // John's entrance: it jumps out at 1.06 s and lands at 1.44 s
        ctx.later(21, () => { ctx.sound("random.splash", at, { volume: 1, pitch: 0.8 }); ctx.burst(ctx.v.up(at, 0.3), "water", { count: 14, speed: 3, size: 0.14 }); });
        ctx.later(29, () => { ctx.sound("mob.frog.ambient", at, { volume: 1, pitch: 0.6 }); ctx.debris(at, "earth", { count: 10, speed: 2.5 }); });
        return { point: ctx.v.up(at, 1) };
      },
    },
  },
};
