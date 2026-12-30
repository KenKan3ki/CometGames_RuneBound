// 1. Fishing: the old Fishing test pack (skills/fishing_test, detect.js is its file unchanged), started from the test book.
import { BlockVolume, ItemStack, system } from "@minecraft/server";
import { plainTrinket } from "../engine/compass.js";
import { bagOf, BOOK } from "./kit.js";
import { kindOf, lines, onReel, seenBy } from "./detect.js";

const STICK = "minecraft:stick", ROD = "minecraft:fishing_rod";
const STEPS = [
  { goal: 20, name: "Fish", text: "Fish normally until it says 20 of 20." },
  { goal: 5, name: "Empty lines", text: "Cast, then reel in right away, before anything bites. 5 times." },
  { goal: 5, name: "Animals", text: "Hook the sheep and reel it in. 5 times." },
  { goal: 5, name: "Items in the water", text: "Cast, wait until a stick lands by your bobber, then reel in. 5 times." },
];
const nice = (id) => id.replace(/^.*:/, "").replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
const dropped = new Map();
const running = new Map();   // player id -> T
function bagCount(p) {
  const out = {}, c = bagOf(p);
  for (let i = 0; i < c.size; i++) { const it = c.getItem(i); if (it) { const id = plainTrinket(it.typeId); out[id] = (out[id] ?? 0) + it.amount; } }   // a compass that turns isn't a catch
  return out;
}

export default {
  id: "fishing", name: "Fishing", where: "one", minutes: 5,
  intro: "Can Runebound tell when you catch something? You get a fast rod. If there's no water near you, the pond button digs a small one.",
  start(t) {
    Object.assign(t.d, { step: 0, done: [0, 0, 0, 0], seen: 0, missed: 0, wrong: 0, extra: 0, kinds: {}, dist: 0, late: [], dip: 0, dipNo: 0, noBag: 0 });
    t.survive();
    t.hold(t.enchant(new ItemStack(ROD, 1), [["lure", 3], ["unbreaking", 3]]));
    running.set(t.p.id, t);
    t.every(5, () => stick(t));
    tell(t);
  },
  lines(t) { const s = STEPS[t.d.step]; return s ? [`Step ${t.d.step + 1} of 4: ${s.name}, ${t.d.done[t.d.step]} of ${s.goal}`, s.text] : []; },
  buttons(t) {
    return [
      ["Dig a pond in front of me", () => pond(t)],
      ...(t.d.step === 2 ? [["Another sheep", () => sheep(t)]] : []),
      ["Skip this step", () => next(t)],
    ];
  },
  result(t) {
    const d = t.d, late = d.late.length ? `${Math.min(...d.late)}:${Math.max(...d.late)}` : "-", got = d.seen - d.extra;
    return {
      v: d.missed === 0 && d.wrong === 0 && d.done.every((n, i) => n >= STEPS[i].goal) ? "ok" : d.done[0] < 5 ? "part" : d.missed || d.wrong ? "bad" : "part",
      n: `${got}/${got + d.missed} wrong ${d.wrong}, ${d.done.join("/")} far ${d.dist.toFixed(1)} late ${late} dip ${d.dip}/${d.dip + d.dipNo} nobag ${d.noBag} by ${seenBy.spawnEvent}/${seenBy.polled}/${seenBy.removeEvent}/${seenBy.owner} ${["fish", "junk", "treasure"].map((k) => d.kinds[k] ?? 0).join("/")}`,
    };
  },
};

function tell(t) {
  const s = STEPS[t.d.step];
  if (!s) return t.done();
  t.say(`§eStep ${t.d.step + 1} of 4: ${s.name}.§r ${s.text}`);
  if (t.d.step === 2) sheep(t);
}
function next(t) { t.d.step++; t.sound("random.levelup"); tell(t); }
function sheep(t) { t.spawn("minecraft:sheep", t.spot(4)); }
function pond(t) {
  const c = t.spot(7), at = (x, y, z) => ({ x: Math.floor(c.x) + x, y: c.y + y, z: Math.floor(c.z) + z });
  t.p.dimension.fillBlocks(new BlockVolume(at(-3, -3, -3), at(3, -1, 3)), "minecraft:water", { ignoreChunkBoundErrors: true });
}
/** Step 4: a stick lands by the bobber. */
function stick(t) {
  if (t.d.step !== 3) return;
  for (const h of lines()) {
    if (h.owner.id !== t.p.id || h.stick || h.gone !== undefined || system.currentTick - h.start < 25) continue;
    h.stick = true;
    const e = t.p.dimension.spawnItem(new ItemStack(STICK, 1), { x: h.at.x + 0.4, y: h.at.y + 0.6, z: h.at.z + 0.4 });
    dropped.set(e.id, e);
    t.good("A stick landed. Reel in now");
  }
}

onReel((c) => {
  const t = running.get(c.player?.id);
  if (!t || t.over || t.d.step >= STEPS.length) return;
  const { p, d } = t, step = d.step, before = bagCount(p), what = c.stack ? nice(c.stack.typeId) : "something";
  if (c.caught) {
    d.dist = Math.max(d.dist, c.nearest);
    d.late = [...d.late, c.late].slice(-40);
    if (c.stack?.typeId !== STICK) { if (c.dipped) d.dip++; else d.dipNo++; }
  }
  const own = step === 3 && c.caught && c.stack?.typeId === STICK && dropped.has(c.itemId);
  dropped.forEach((e, id) => { try { e.remove(); } catch { /* picked up */ } dropped.delete(id); });
  // Two and a half seconds later the catch is in the bag, if there was one: that is the check on what the script saw.
  t.later(50, () => {
    const now = bagCount(p), got = Object.keys(now).filter((id) => id !== BOOK && now[id] > (before[id] ?? 0) && !(step === 3 && id === STICK));
    const count = () => { d.done[step]++; return `${d.done[step]} of ${STEPS[step].goal}`; };
    if (c.caught && !own) {
      const inBag = c.stack && got.includes(c.stack.typeId);
      if (!inBag) d.noBag++;
      if (inBag || step === 0) {
        d.seen++;
        const k = kindOf(c.stack);
        d.kinds[k] = (d.kinds[k] ?? 0) + 1;
        if (step === 0) t.good(`Saw a catch: ${what}, ${count()}`); else { d.extra++; t.good(`A real bite: ${what}`); }
      } else { d.wrong++; t.bad(`Took ${what} for a catch, ${count()}`); }
    } else if (step === 0 && got.length) { d.missed++; t.bad(`Missed ${got.map(nice).join(", ")}, ${count()}`); }
    else if (own) { d.wrong++; t.bad(`Took the stick for a catch, ${count()}`); }
    else if (step !== 0) t.good(`Right, no catch: ${count()}`);
    if (d.step === step && d.done[step] >= STEPS[step].goal) next(t);
  });
});
