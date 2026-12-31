"""What the flyers' clips share (raven.py, dragon.py, hawk.py). The script tells which one with the property mcrpg:pose (engine/helper_fly.js):
0 in the air, 1 landing, 2 on the ground, 3 crouching to jump."""
import json, sys
RP = sys.argv[1] + "/resource_pack/"
load = lambda f: json.load(open(RP + f, encoding="utf-8"))
def save(f, j): open(RP + f, "w", encoding="utf-8").write(json.dumps(j, indent=1, ensure_ascii=False) + "\n")
LIFE = "query.life_time"; P = "query.property('mcrpg:pose')"; Z = [0, 0, 0]
snap = lambda speed, at, sharp=8.0: f"math.clamp(math.sin({LIFE} * {speed} + {at}) * {sharp}, -1.0, 1.0)"            # a bird's head: it jumps from one way of looking to the next
def now_and_then(speed, at, over): return f"math.clamp((math.sin({LIFE} * {speed} + {at}) - {over}) * {round(2.2 / (1 - over), 1)}, 0.0, 1.0)"
def pair(b, rot=None, pos=None, scale=None):   # left as written, right mirrored
    neg = lambda v: -v if isinstance(v, (int, float)) else f"-({v})"
    out = {}
    for s in "lr":
        k = {}
        if rot: k["rotation"] = [rot[0], *(rot[1:] if s == "l" else map(neg, rot[1:]))]
        if pos: k["position"] = [pos[0] if s == "l" else neg(pos[0]), *pos[1:]]
        if scale: k["scale"] = scale
        out[f"{b}_{s}"] = k
    return out
def keys(*k): return {f"{t:.2f}": {"post": v, "lerp_mode": "catmullrom"} for t, v in k}
def both(b, *k): return {f"{b}_{s}": {"rotation": keys(*((t, v if s == "l" else [v[0], -v[1], -v[2]]) for t, v in k))} for s in "lr"}
ease = lambda v: f"variable.{v}_e = variable.{v} * variable.{v} * (3.0 - 2.0 * variable.{v});"
ramp = lambda v, on, up, down: f"variable.{v} = math.clamp(variable.{v} + (({on}) ? {up} : -{down}) * query.delta_time, 0.0, 1.0);"
def ground(quick=7.0, close=2.4, brake=3.5):   # how fast it's down, shuts its wings and brakes
    return [ramp("ground", f"{P} >= 2 && query.is_alive", quick, 6.0), ease("ground"), ramp("shut", f"{P} == 2 && query.is_alive", close, 5.0), ease("shut"), ramp("flare", f"{P} == 1 && query.is_alive", brake, 5.0), ease("flare"),
            "variable.pace = variable.ground_e * math.clamp(query.modified_move_speed * 6.0 - 0.2, 0.0, 1.0);"]
def lean(most, speed): return [f"variable.bank = math.lerp(variable.bank, math.clamp(math.min_angle(query.body_y_rotation - variable.yaw) / math.max(query.delta_time, 0.001) * -0.22, -{most}, {most}), math.min(1.0, query.delta_time * {speed}));",   # the crow's lean, which John saw and approved
                               "variable.yaw = query.body_y_rotation;"]
leap_controller = {"initial_state": "no", "states": {
    "no": {"transitions": [{"up": f"{P} == 3"}]},
    "up": {"animations": ["leap"], "transitions": [{"no": f"query.all_animations_finished && {P} != 3"}], "blend_transition": 0.1}}}
def build(name, clips, new, beat, always=()):
    """clips: stand, fold, walk, flare, leap. new: pre_animation lines. beat: the variable of how big its wings beat. always: bones of its fly clip that go on on the ground."""
    A = f"animation.mcrpg.{name}."; f = f"animations/{name}.animation.json"; j = load(f); a = j["animations"]
    for k, v in clips.items(): a[A + k] = v
    fly = a[A + "fly"]["bones"]   # the wings beat on for a moment after it touched the ground, the body doesn't
    for clip, own in (("wings", lambda b: b.startswith("wing")), ("glow", lambda b: b in always)):
        w = {b: fly.pop(b) for b in list(fly) if own(b)}
        if w: a[A + clip] = {"loop": True, "bones": w}
    save(f, j)
    f = f"animation_controllers/{name}.animation_controllers.json"; j = load(f)
    j["animation_controllers"][f"controller.animation.mcrpg.{name}.leap"] = leap_controller
    save(f, j)
    f = f"entity/{name}.entity.json"; j = load(f); d = j["minecraft:client_entity"]["description"]; s = d["scripts"]; own = [*clips, "wings", *(["glow"] if always else [])]
    for k in own: d["animations"][k] = A + k
    d["animations"]["leap_controller"] = f"controller.animation.mcrpg.{name}.leap"
    mine = [x.split(" = ")[0] for x in new]
    s["initialize"] = [x for x in s["initialize"] if x.split(" = ")[0] not in mine] + [f"{x} = {'query.body_y_rotation' if x == 'variable.yaw' else 0.0};" for x in mine]
    pre = [x for x in s["pre_animation"] if x.split(" = ")[0] not in mine]; add = " * (1.0 + 0.25 * variable.flare_e) * (1.0 - 0.75 * variable.ground_e)"
    i = next(i for i, x in enumerate(pre) if x.startswith(f"variable.{beat} = "))
    if add not in pre[i]: pre[i] = pre[i][:-1] + add + ";"
    s["pre_animation"] = new + pre
    s["animate"] = [{"fly": "1.0 - variable.ground_e"}, {"wings": "1.0 - variable.shut_e"}, *(["glow"] if always else []), {"stand": "variable.ground_e"}, {"fold": "variable.shut_e"}, {"walk": "variable.pace"}, {"flare": "variable.flare_e * (1.0 - variable.ground_e)"}, "leap_controller",
                    *[x for x in s["animate"] if not (x in ("fly", "glow", "leap_controller") or isinstance(x, dict) and set(x) & {"fly", *own})]]
    save(f, j); print(name, "ok")
