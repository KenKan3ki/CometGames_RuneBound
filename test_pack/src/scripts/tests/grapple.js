// The Grapple (the Vine Hook until 0.72.0; same id) as it will be in Runebound (0.69.0, engine/vine_hook.js), with its own six hooks: swing and climb, a wall, and being pulled.
import { st } from "../engine/state.js";
import { useWord } from "./kit.js";

const HOOK = "mcrpg:vine_hook", HIGH = 15, START = 7, TOWER = 12, yes = (v) => (v === undefined ? "?" : +v);
const STEPS = ["swing", "wall", "pull"];
const SAY = {
  swing: (t) => `Look at some floating moss and ${useWord(t.p)}. Swing a little, then push ${stickWord(t.p)} forward to climb the chain, and back to go down. Jump lets go, crouch lets you down softly.`,
  wall: () => "Go near the stone tower. Hook its side, close to the top, climb up the chain and onto the tower.",
  pull: () => "From the top of the tower, hook the gold block on the ground. It should pull you there without hurting you.",
};
const stickWord = (p) => { try { return p.inputInfo.lastInputModeUsed === "Touch" ? "the arrows" : "the left stick"; } catch { return "the stick"; } };

export const grapple = {
  id: "grapple", name: "Grapple", where: "one", minutes: 4,
  intro: "The Grapple, which was the Vine Hook: a claw on a chain. It has a new look, you can climb it, and it hooks any side of a block. It has six hooks. One comes back every 4 seconds while you're on the ground.",
  start(t) {
    t.be("fighter");
    const base = t.ground(t.p.location), v = t.p.getViewDirection(), n = Math.abs(v.x) > Math.abs(v.z) ? { x: Math.sign(v.x), z: 0 } : { x: 0, z: Math.sign(v.z) || 1 };
    const at = (far, side, y) => ({ x: base.x + n.x * far - n.z * side, y: base.y + y, z: base.z + n.z * far + n.x * side });
    const slab = (id, far, side, y) => { for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) t.put(id, at(far + a, side + b, y)); };
    for (const far of [11, 23, 35]) for (const side of [0, 12]) slab("minecraft:moss_block", far, side, HIGH);
    for (let y = 0; y < TOWER; y++) slab("minecraft:stone_bricks", 15, -12, y);
    slab("minecraft:oak_planks", 0, 0, START - 1);
    t.tower = at(15, -12, TOWER); t.gold = at(6, -12, 0); t.put("minecraft:gold_block", t.gold);
    t.top = at(0, 0, START); t.first = at(11, 0, HIGH);
    Object.assign(t.d, { hooks: 0, top: 0, off: 0, n: 0, sets: 0, up: 0, down: 0 });
    t.p.teleport(t.top, { facingLocation: t.first });
    t.hold(HOOK);
    t.every(1, () => tick(t));
    go(t, "swing");
  },
  lines(t) { return [`Step ${STEPS.indexOf(t.d.step) + 1} of 3`, SAY[t.d.step](t), t.d.step === "swing" ? `Climbed ${Math.min(3, Math.floor(t.d.up))} of 3 blocks up, ${Math.min(3, Math.floor(t.d.down))} of 3 down` : ""]; },
  buttons(t) { return [["Back to the start", () => { t.p.teleport(t.top, { facingLocation: t.first }); }], ["It doesn't work", () => { t.d[t.d.step] = false; next(t); }], ["Skip this step", () => next(t)]]; },
  result(t) {
    const { d } = t, asked = [d.rope, d.climb, d.smooth], did = STEPS.map((x) => d[x]);
    return { v: [...asked, ...did].includes(false) ? "bad" : [...asked, ...did].includes(undefined) ? "part" : "ok",
      n: `hooks ${d.hooks} top ${Math.round(d.top * 20)} off ${(d.off / Math.max(1, d.n)).toFixed(2)} sets ${d.sets} up ${d.up.toFixed(0)} down ${d.down.toFixed(0)} | wall ${yes(d.wall)} pull ${yes(d.pull)} | rope ${yes(d.rope)} climb ${yes(d.climb)} smooth ${yes(d.smooth)} enough ${yes(d.enough)}` };
  },
};

function go(t, step) { t.d.step = step; t.late = false; t.say(SAY[step](t)); }
function next(t) {
  const step = STEPS[STEPS.indexOf(t.d.step) + 1];
  t.sound("random.levelup");
  if (step) return go(t, step);
  t.late = true;
  const q = [["rope", "Could you see the claw and the chain well?", "Yes", "No"], ["climb", "Did climbing up and down work well?", "Yes", "No"], ["smooth", "Did it move as smoothly as swing A did?", "Yes, smooth", "No, it stuttered"], ["enough", "Six hooks, and one back every 4 seconds on the ground: is that enough?", "Yes, enough", "No, I want more"]];
  const one = (i) => (i < q.length ? t.ask(q[i][1], q[i][2], q[i][3], (a) => { t.d[q[i][0]] = a; one(i + 1); }) : t.done());
  return one(0);
}
/** Every tick: what the hook does, and is the step done? A step waits a moment before the next one, so he sees where he ended up. */
function tick(t) {
  const { d, p } = t, h = st(p).hook, l = p.location;
  if (h && h !== t.h) { d.hooks++; t.want = undefined; }
  t.h = h;
  if (h?.sent && h.mode !== "fall") {
    d.n++; d.off += h.off; d.top = Math.max(d.top, Math.hypot(h.v.x, h.v.y, h.v.z)); d.sets += h.sets - (t.sets?.[0] === h ? t.sets[1] : 0); t.sets = [h, h.sets];
    if (h.mode === "swing") { const by = (t.want ?? h.want) - h.want; if (by > 0) d.up += by; else d.down -= by; t.want = h.want; }
    if (h.mode === "pull" && !h.pulled) t.pulling = t.now();
  }
  if (t.late) return;
  const near = (a, r) => Math.hypot(l.x - a.x, l.z - a.z) < r, done = d.step === "swing" ? d.up >= 3 && d.down >= 3 : d.step === "wall" ? p.isOnGround && near(t.tower, 2.2) && Math.abs(l.y - t.tower.y) < 0.6 : p.isOnGround && near(t.gold, 2.5) && t.now() - (t.pulling ?? -999) < 60;
  if (!done) return;
  d[d.step] = true; t.late = true;
  t.later(d.step === "swing" ? 1 : 30, () => next(t));
}
