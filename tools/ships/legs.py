"""The Rune Plane's six legs, and the motion that keeps their feet where they belong.
Each leg is an insect's: a hip that turns, a wooden thigh that arches up and out, a brass knee, an iron shin down to a foot pad.
Feet are solved, never guessed: give a sole a place and solve() turns the joints to put it there.
Numbers are in final model pixels (the ground is y = 0, the front is -z). model.py hangs the cubes, build.py writes the clips.

The clips, all driven by variables that the client entity works out in pre_animation:
  stance   variable.drop: how far the body has sunk onto planted feet. 0 standing, 0.8 parked and asleep on its belly, more for a hard landing.
  fold     variable.air: 0 standing, 0.1 legs reaching down to land, 1 tucked along the flanks. Front pair first, the others after.
  walk     a tripod gait on the distance moved, for when somebody steers it along the ground.
  shuffle  a habit while it waits with a pilot aboard: one front foot lifts and plants again, then a hind one.
"""
import math

L1, L2, ANKLE = 10.0, 11.0, 1.0                 # thigh, shin (knee to ankle), sole below the ankle
DROP = 4.0                                      # pixels the body sinks at drop = 1
HIPS = {"f": (6.3, -15, 17, -21), "m": (8.3, -4, 18.5, -4), "h": (9.0, 14, 19.0, 22)}   # pair: hip x, hip z, foot x, foot z. The front pair hangs on the chest,
SPEC = {f"{p}_{q}": dict(hip=(hx * k, 9, hz), foot=(fx * k, 0, fz))                          # the other two under the seat rails, so the thighs clear them
        for p, (hx, hz, fx, fz) in HIPS.items() for q, k in (("l", 1), ("r", -1))}
ORDER = list(SPEC)

def solve(k, foot, spec=SPEC):
    """Joint rotations that put leg k's sole at foot (in the body's space). The knee always arches up, as on a spider."""
    (hx, hy, hz), (fx, fy, fz), (x0, _, z0) = spec[k]["hip"], foot, spec[k]["foot"]; m = 1 if hx > 0 else -1; dy = fy + ANKLE - hy
    inner = lambda d: math.acos(max(-1, min(1, (L1 ** 2 + d * d - L2 ** 2) / (2 * L1 * d))))
    yaw = math.atan2(-(fz - hz), (fx - hx) * m); home = math.atan2(-(z0 - hz), (x0 - hx) * m); flat = math.hypot(fx - hx, fz - hz)
    d = max(abs(L1 - L2) + .3, min(L1 + L2 - .05, math.hypot(flat, dy))); base = math.atan2(dy, flat); up = base + inner(d)
    tot = math.degrees(math.atan2(-(d * math.cos(base) - L1 * math.cos(up)), -(d * math.sin(base) - L1 * math.sin(up)))); lift = -math.degrees(up)
    return {"hip": (0, math.degrees(yaw) * m, 0), "leg": (0, 0, lift * m), "shin": (0, 0, (tot - lift) * m), "foot": (0, math.degrees(home - yaw) * m, -tot * m)}
def rest(k): return solve(k, SPEC[k]["foot"])
def joint(k):
    """Where hip, knee and ankle are in the unbent leg the cubes hang on: thigh straight out along x, shin straight down."""
    x, y, z = SPEC[k]["hip"]; m = 1 if x > 0 else -1
    return {"hip": (x, y, z), "knee": (x + L1 * m, y, z), "ankle": (x + L1 * m, y - L2, z), "side": m}
def bones(parent="body", lift=0):
    """Bones for the model, with the standing pose as their rest rotation, so clips hold only the change. lift: model.py builds before lowering."""
    up = lambda v: (v[0], v[1] + lift, v[2]); out = []
    for k in SPEC:
        r, j = rest(k), joint(k)
        out += [(f"hip_{k}", parent, up(j["hip"]), r["hip"]), (f"leg_{k}", f"hip_{k}", up(j["hip"]), r["leg"]), (f"shin_{k}", f"leg_{k}", up(j["knee"]), r["shin"]), (f"foot_{k}", f"shin_{k}", up(j["ankle"]), r["foot"])]
    return out

# ---------------------------------------------------------------- clips
def change(k, pose):
    """A pose as the change from standing, the way a clip holds it. pose: joint rotations, as solve() gives them."""
    r0 = rest(k); return {b: [round((a - c + 180) % 360 - 180, 2) for a, c in zip(v, r0[b])] for b, v in pose.items()}
def mix(a, b, u):
    return {n: tuple(x + (y - x) * u for x, y in zip(a[n], b[n])) for n in a}
def smooth(u): u = max(0.0, min(1.0, u)); return u * u * (3 - 2 * u)
def bake(track, times, scale=1.0):
    """track(time) -> {leg: pose} -> keyframes for every leg bone, linear because they are sampled finely."""
    out = {}
    for t in times:
        for k, pose in track(t).items():
            for b, v in change(k, pose).items(): out.setdefault(f"{b}_{k}", {})[f"{t * scale:.4g}" if t else "0.0"] = v
    return {n: {"rotation": keys} for n, keys in out.items()}

def sunk(k, drop):
    """The body has sunk by drop: the sole stays where it was on the ground, so in the body's space it rises."""
    x, _, z = SPEC[k]["foot"]; return solve(k, (x, DROP * drop, z))
STANCE = (-.25, .95)                            # 0.95: the belly stops a hair above the ground                           # the range of variable.drop the stance clip covers
def stance():
    lo, hi = STANCE; n = 30; times = [i / n for i in range(n + 1)]
    clip = bake(lambda u: {k: sunk(k, lo + (hi - lo) * u) for k in SPEC}, times, hi - lo)
    clip["body"] = {"position": {f"{u * (hi - lo):.4g}" if u else "0.0": [0, round(-DROP * (lo + (hi - lo) * u), 3), 0] for u in times}}
    return {"loop": "hold_on_last_frame", "animation_length": hi - lo, "anim_time_update": f"math.clamp(variable.drop - ({lo}), 0.0, {hi - lo})", "bones": clip}

TUCK = {"f": (-70.5, 0.0, -90.0, 3.8), "m": (-77.3, 30.1, -114.4, -86.9), "h": (-83.7, 19.5, -93.5, -90.8)}   # hip turn, thigh, shin, foot of the left leg
def tucked(k):
    """In flight the legs trail straight back like a dragonfly's: the front pair along the flanks, the other two under the tail.
    Found with the skill's posefind (tools: see docs/notes/rune-ships.md): each part at least 0.4 px clear of the hull, the wings and the other legs, also halfway there."""
    m = 1 if SPEC[k]["hip"][0] > 0 else -1; y, l, sh, f = TUCK[k[0]]
    return {"hip": (0, y * m, 0), "leg": (0, 0, l * m), "shin": (0, 0, sh * m), "foot": (0, 0, f * m)}
def pushed(k):
    """Pushing off: the leg straightens and the sole stays down while the body rises away from the ground."""
    x, _, z = SPEC[k]["foot"]; return solve(k, (x * .9, -3.5, z))
def trailing(k):
    """Just off the ground: the feet drag back and hang."""
    x, _, z = SPEC[k]["foot"]; hz = SPEC[k]["hip"][2]; return solve(k, (x * .85, -3, z + 7 + (hz - z) * .2))
LATE = {"f": 0.0, "m": .07, "h": .14}           # the front pair folds first, the hind pair last
def fold_pose(k, a):
    u = max(0.0, min(1.0, (a - LATE[k[0]]) / (1 - .14)))
    keys = [(0, rest(k)), (.18, pushed(k)), (.40, trailing(k)), (.72, mix(trailing(k), tucked(k), .82)), (1, tucked(k))]
    for (u0, p0), (u1, p1) in zip(keys, keys[1:]):
        if u <= u1: return mix(p0, p1, smooth((u - u0) / (u1 - u0)))
    return tucked(k)
def fold():
    n = 50; times = [i / n for i in range(n + 1)]
    return {"loop": "hold_on_last_frame", "animation_length": 1.0, "anim_time_update": "variable.air", "bones": bake(lambda a: {k: fold_pose(k, a) for k in SPEC}, times)}

TRIPOD = {"f_l": 0, "m_r": .02, "h_l": .04, "f_r": .5, "m_l": .52, "h_r": .54}
STEP, DUTY, LIFT, BOB = 9.0, .56, 4.0, .6
def walk():
    """Three feet down while the other three swing: a planted sole slides back exactly as fast as the ground moves."""
    def foot(k, t):
        x, _, z = SPEC[k]["foot"]; p = (t - TRIPOD[k]) % 1.0
        sag = BOB * abs(math.sin(math.pi * 2 * t))                  # the body dips as each tripod lands: the soles stay on the ground
        if p < DUTY: return x, sag, z + STEP * (p / DUTY - .5)
        u = (p - DUTY) / (1 - DUTY); return x + math.copysign(1.5, x) * math.sin(math.pi * u), sag + LIFT * math.sin(math.pi * u ** .8) ** .9, z + STEP * (.5 - smooth(u))
    cycle = round(STEP / DUTY / 16 * 4, 3)      # modified_distance_moved grows by about 4 per block
    clip = bake(lambda t: {k: solve(k, foot(k, t)) for k in SPEC}, [i / 48 for i in range(49)])
    clip["body"] = {"position": {f"{t:.4g}" if t else "0.0": [0, round(-BOB * abs(math.sin(math.pi * 2 * t)), 2), 0] for t in [i / 16 for i in range(17)]},
                    "rotation": {f"{t:.4g}" if t else "0.0": [0, 0, round(.8 * math.sin(math.pi * 2 * t), 2)] for t in [i / 16 for i in range(17)]}}
    return {"loop": True, "animation_length": 1.0, "anim_time_update": f"math.mod(query.modified_distance_moved / {cycle}, 1.0)", "bones": clip}

SHUFFLE = 9.0                                   # seconds between two shuffles
def shuffle():
    """While it waits with a pilot aboard, one front foot lifts and taps down again; a moment later a hind foot does the same."""
    def foot(k, t):
        x, _, z = SPEC[k]["foot"]
        for leg, start, reach in (("f_l", 6.2, -2.5), ("h_r", 7.1, 1.5)):
            if k == leg and start <= t <= start + .6:
                u = (t - start) / .6; return x + math.copysign(.8, x) * math.sin(math.pi * u), 2.5 * math.sin(math.pi * u ** .8), z + reach * math.sin(math.pi * u)
        return x, 0, z
    times = sorted({*(i * .05 for i in range(int(SHUFFLE / .05) + 1))})
    return {"loop": True, "animation_length": SHUFFLE, "bones": bake(lambda t: {k: solve(k, foot(k, t)) for k in SPEC}, times)}
