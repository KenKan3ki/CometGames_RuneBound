// 0.72.0: does a taunt really turn monsters round? (engine/taunt.js) Only the game can show that a script's hit sets off Mojang's hurt_by_target.
// An iron golem fights two husks and a pillager a few blocks away. First he only watches (whom do they hit without a taunt?), then he uses Guardian's Vow, which
// neither hurts nor pulls anybody, and stands still.
import { isTaunted } from "../engine/taunt.js";
import { dist, useWord } from "./kit.js";

const FOES = ["minecraft:husk", "minecraft:pillager", "minecraft:husk"], FAR = 4, BEFORE = 160, AFTER = 200;   // blocks (the Vow reaches 8, and the monsters stand behind the golem); ticks
const SAY = {
  before: () => "Stand still and don't touch anything. The golem and the monsters should fight each other.",
  call: (t) => `Now stay where you are and use Guardian's Vow: ${useWord(t.p)} with the hammer in your hand.`,
  after: () => "Stand still and watch: they should leave the golem and come for you, for 10 seconds. Don't hit them.",
};
const alive = (e) => { try { return e.isValid && e.getComponent("minecraft:health").currentValue > 0; } catch { return false; } };

export const taunt = {
  id: "taunt", name: "Taunt", where: "one", minutes: 2,
  intro: "Does a Vanguard's taunt make monsters leave a friend and come for you? An iron golem plays your friend.",
  start(t) {
    t.be("vanguard");
    t.hold(t.weapon("mcrpg:iron_hammer", { use: ["guardians_vow"] }));
    t.golem = t.spawn("minecraft:iron_golem", t.spot(FAR));
    t.foes = FOES.map((id, i) => t.spawn(id, t.spot(FAR + 1.5, (i - 1) * 1.5)));
    Object.assign(t.d, { me0: 0, golem0: 0, me: 0, golem: 0, who: {}, near: "" });
    t.every(20, () => { for (const e of [t.golem, ...t.foes]) if (alive(e)) try { e.addEffect("resistance", 60, { amplifier: 2, showParticles: false }); e.getComponent("minecraft:health").resetToMaxValue(); } catch { /* gone */ } });   // the fight has to last
    t.every(20, () => { try { t.p.addEffect("resistance", 60, { amplifier: 2, showParticles: false }); } catch { /* dead */ } });
    t.every(5, () => tick(t));
    go(t, "before");
  },
  lines(t) { return [SAY[t.d.step]?.(t) ?? "", `Hits on you: ${t.d.me}. On the golem: ${t.d.golem}`]; },
  buttons(t) { return [["It doesn't work", () => { t.d.came = false; t.done(); }]]; },
  hurt(t, ev) {
    const by = ev.damageSource.damagingEntity, i = t.foes?.findIndex((e) => e.id === by?.id) ?? -1, { d } = t;
    if (i < 0) return;
    const me = ev.hurtEntity.id === t.p.id;
    if (!me && ev.hurtEntity.id !== t.golem.id) return;
    if (d.step === "before") d[me ? "me0" : "golem0"]++;
    else if (d.step === "after" && t.now() - t.at > 20) {   // the first second doesn't count: a blow that was already on its way
      d[me ? "me" : "golem"]++;
      if (me) d.who[i] ??= t.now() - t.at;
    }
  },
  /** Two of three is enough: Minecraft protects him for half a second too, so one of them may never land a hit. */
  result(t) {
    const { d } = t, came = Object.keys(d.who).length;
    return { v: d.came === undefined ? "part" : d.came && d.calm !== false && came >= 2 && d.me > d.golem ? "ok" : "bad",
      n: `before me ${d.me0} golem ${d.golem0} | after me ${d.me} golem ${d.golem} came ${came}/3 first ${FOES.map((_, i) => (d.who[i] === undefined ? "-" : (d.who[i] / 20).toFixed(1))).join(",")}s near ${d.near || "?"} | came ${d.came === undefined ? "?" : +d.came} calm ${d.calm === undefined ? "?" : +d.calm}` };
  },
};
function go(t, step) { t.d.step = step; t.at = t.now(); t.say(SAY[step](t)); t.sound("random.orb"); }
function tick(t) {
  const { d } = t, since = t.now() - t.at;
  if (d.step === "before" && since >= BEFORE) go(t, "call");
  else if (d.step === "call" && t.foes.some((e) => isTaunted(e))) go(t, "after");
  else if (d.step === "after") {
    if (since >= 100 && !d.near) d.near = `${t.foes.filter((e) => alive(e) && dist(e.location, t.p.location) < dist(e.location, t.golem.location)).length}/3`;   // nearer to him than to the golem, after 5 seconds
    if (since < AFTER) return;
    d.step = "asked";
    t.ask("Did the husks and the pillager leave the golem and come for you?", "Yes", "No, or not all", (a) => { d.came = a; t.ask("Did it look right? They get a small nudge now and then, so they may blink red.", "Yes, fine", "No, they blinked or hopped too much", (b) => { d.calm = b; t.done(); }); });
  }
}
