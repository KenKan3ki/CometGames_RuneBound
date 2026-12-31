// Runebound Summoner, a big skill for any trigger (0.24.1: it used to go only on Hold). A mossy stone guardian.
import { summonFx } from "./summon_wolf.js";
import { spotNear } from "../../engine/summons.js";
export default {
  id: "stone_golem",
  type: "spell",
  kind: "active",
  cls: "summoner",
  only: "staff",
  shapes: ["summon"], does: ["minion"],   // which runes work on it (engine/runes.js)
  element: "earth",
  name: "Stone Golem",
  description: "A mossy Stone Golem climbs out of the ground. It is slow and very tough, and its slam hits hard. Good on Hold right-click.",
  level: 8,
  cost: 50,
  icon: { art16: true, glyph: [], colors: ["#77767e", "#9be070"] },
  recipe: ["minecraft:paper", "minecraft:mossy_cobblestone", "minecraft:iron_block"],
  stats: [{ icon: "heal", value: "30 hearts", caption: "health" }, { icon: "damage", value: "5 hearts", caption: "damage" }],
  minion: "mcrpg:stone_golem",   // cost = what it locks: `bound` in MINIONS, engine/summons.js
  tools: {
    staff: {
      text: "The golem starts with 30 hearts, slams for 5 hearts and can't be knocked back. It grows stronger as you level up. The 50 mana it costs stays locked while it lives.",
      cast(ctx) {
        const e = ctx.summon("mcrpg:stone_golem", spotNear(ctx.player, 3));
        if (!e) return;
        const at = e.location;
        summonFx(ctx, at, "earth", "mob.irongolem.repair", 0.6);
        // John's climb-out animation: fists hit the ground at 0.42 s and 0.84 s, and it lands with a thud at 2.48 s,
        // which is when the mobs around it are thrown back
        ctx.later(8, () => ctx.sound("dig.stone", at, { volume: 1, pitch: 0.6 }));
        ctx.later(17, () => ctx.sound("dig.stone", at, { volume: 1, pitch: 0.5 }));
        ctx.later(50, () => {
          ctx.sound("mob.irongolem.hit", at, { volume: 1, pitch: 0.6 });
          for (const m of ctx.mobsNear(at, ctx.area(3))) ctx.apply(m, { damage: 2, knock: 0.6, up: 0.3 }, ctx.v.sub(m.location, at), "earth");
        });
        return { point: ctx.v.up(at, 1) };
      },
    },
  },
};
