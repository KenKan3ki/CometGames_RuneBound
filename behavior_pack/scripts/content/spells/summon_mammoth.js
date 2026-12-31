// Runebound Summoner: the last bull of the ice age, thawed (0.68.0, in the place of the Ancient Treant). What it does beside hitting is in engine/beasts.js.
import { summonFx } from "./summon_wolf.js";
import { spotNear } from "../../engine/summons.js";
export default {
  id: "summon_mammoth",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["summon"], does: ["minion"],   // which runes work on it (engine/runes.js)
  element: "frost",
  name: "Summon Frost Mammoth",
  description: "It wakes up in a block of ice and breaks out. Where it stomps, everything freezes to the spot. Good on Hold right-click.",
  level: 41,
  cost: 70,
  icon: { art16: true, glyph: [], colors: ["#69412d", "#a3d6f2"] },   // art_scripts/scroll_redesign/pictures/summoner.txt
  recipe: ["minecraft:paper", "minecraft:packed_ice", "minecraft:leather", "minecraft:bone"],
  stats: [{ icon: "heal", value: "45 hearts", caption: "health" }, { icon: "damage", value: "10 hearts", caption: "a stomp" }, { icon: "time", value: "2 sec", caption: "frozen" }, { icon: "area", value: "4 blocks", caption: "area" }],
  minion: "mcrpg:frost_mammoth",   // cost = what it locks: `bound` in MINIONS, engine/summons.js
  tools: {
    staff: {
      text: "The mammoth starts with 45 hearts and can't be knocked back. Its stomp takes 10 hearts from everything within 4 blocks of it and freezes it to the spot for 2 seconds. It grows stronger as you level up. The 70 mana it costs stays locked while it lives.",
      cast(ctx) {
        const e = ctx.summon("mcrpg:frost_mammoth", spotNear(ctx.player, 4));
        if (!e) return;
        const at = e.location;
        summonFx(ctx, at, "frost", "dig.stone", 0.4);
        // its entrance: the ice stands at 0.6 s, cracks at 0.92 and 1.18, breaks at 1.45, and it sets its foot down at 2.3 s
        ctx.later(12, () => { ctx.sound("mob.irongolem.hit", at, { volume: 0.8, pitch: 0.4 }); ctx.debris(at, "frost", { count: 18, speed: 4 }); });
        for (const t of [18, 24]) ctx.later(t, () => ctx.sound("random.glass", at, { volume: 0.7, pitch: 0.5 }));
        ctx.later(29, () => { ctx.sound("random.glass", at, { volume: 1, pitch: 0.7 }); ctx.rise(at, "frost", { count: 24, radius: 1.8, size: 0.15, life: 1.2 }); });
        ctx.later(33, () => { ctx.sound("mob.ravager.roar", at, { volume: 0.7, pitch: 1.4 }); });
        ctx.later(46, () => { ctx.sound("mob.ravager.step", at, { volume: 1, pitch: 0.8 }); if (ctx.near({ location: at }, 8)) ctx.shake(0.15, 0.3); });
        return { point: ctx.v.up(at, 1) };
      },
    },
  },
};
