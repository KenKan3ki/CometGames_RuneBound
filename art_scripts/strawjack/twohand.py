"""Strawjack's Pitchfork in both hands, with a jab forward. Mojang's own spear tag switches the normal swing off; four player animations get our poses, for this item only.
Uses Runebound's arm simulation (heldkit2). x = the player's right, y up, -z forward. In first person: right, up, ahead."""
import sys, math, json; from pathlib import Path; H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent / "held_weapons")); import numpy as np
from posekit import *; from sim import rot, euler, vanilla
import held
import scythe_pose as S                                            # Runebound's own scythe: how it is held, outside and through your eyes
TAG = "query.equipped_item_any_tag('slot.weapon.mainhand', 'mcrpg:pitchfork')"; G2 = held.GRIP * 2 ** .5
# Three poses. hold: exactly the scythe's. back: already level and drawn back, so that the thrust itself is nothing but forward. jab: arms and shaft all the way out. The body and the head are never turned.
# outside: right arm azimuth and elevation, left arm azimuth and elevation, roll of the head, slide (- = forward)
H3 = S.HOLD[3:]; K3 = {"hold": (*H3, 0), "back": None, "jab": None}
# your own eyes: the scythe's hold a little further in, so the tines stay on the screen. Right fist, left fist (right, up, ahead), roll, slide
F1 = (S.FH[0] - 3.2, S.FH[1] - 1, S.FH[2] + 1, S.FH[3] - 3.2, S.FH[4] - 1, S.FH[5] + 1, S.FH[6]); K1 = {"hold": (*F1, 0)}
BUTT = 30.5 * 2 ** .5 - G2; far = lambda gap, rest=2.6: -(BUTT - gap - rest)      # how far the shaft may slide forward: its end must stay in the left hand
def aim(fist, tip=(0, -.3, 58), gap=8.5):
    """Both fists on one line that ends in the crosshair (right 0, up 0): the middle tine must arrive exactly there."""
    f = np.array(fist, float); u = U(np.subtract(tip, f)); return (*f, *(f - u * gap), 0), u
FIST = (1.2, -7.4, 26); K1["jab"], _u = aim(FIST); K1["back"] = (*aim(np.subtract(FIST, _u * 11))[0], 3); K1["jab"] = (*K1["jab"], far(8.5, 1.0))
def level(z, slide=None, gap=6):
    """Both fists in front of the chest, the right one z ahead, the shaft level and as straight ahead as two arms allow."""
    rng = np.random.default_rng(1)
    def cost(p):
        pr, pl = SR + arm(p[0], p[1], HR) @ HR, SL + arm(p[2], p[3], HL) @ HL; d = pr - pl; n = np.linalg.norm(d); u = d / n; return 60 * (u[0] ** 2 + (u[1] - .04) ** 2) + .25 * (n - gap) ** 2 + 2 * max(0, 3.6 - n) ** 2 + .15 * (pr[1] - 16.5) ** 2 + .6 * (pr[2] - z) ** 2 + 3 * max(0, 2.6 + pl[2]) ** 2, u, n, pr
    p = np.array((-20., -35, 50, -45)); v = cost(p)[0]; sig = 30.
    for i in range(9000):
        q = p + rng.normal(0, sig, 4); w = cost(q)[0]
        if w < v: p, v = q, w
        if i % 60 == 59: sig = max(.1, sig * .955)
    _, u, n, pr = cost(p); print("level at", z, "points", np.round(u, 2), "fists apart", round(float(n), 1), "right fist", np.round(pr, 1)); return (*p, 0, far(n) if slide is None else slide)
def third(v):
    a, b, e, f, rho, slide = v; R, L = arm(a, b, HR), arm(e, f, HL); d = (SR + R @ HR) - (SL + L @ HL); return dict(R=R, L=L, lean=R.T @ weapon(d, side(d, rho)), slide=slide)
def first(v): s = S.first(v[:7]); return dict(R=s["R"], L=s["L"], pr=s["pr"], pl=s["pl"], lean=s["lean"], slide=v[7])
# No keyframes: with "- this" in them they jump between two poses in the game. The poses are blended with two numbers instead, worked out from how far the swing is.
# W1: 0 at rest, 1 level and drawn back (and stays 1 through the jab); W2: 0, then 1 once the jab is out. Both run back to 0 together. Times in seconds.
SWING, DRAWN, OUT, BACK = .7, .1, .25, .36
_c = lambda a, b: f"math.clamp((v.attack_time - {a / SWING:.4f}) * {SWING / (b - a):.4f}, 0.0, 1.0)"
_r = f"math.hermite_blend({_c(BACK, SWING)})"; W1 = f"(math.hermite_blend({_c(0, DRAWN)}) - {_r})"; W2 = f"(math.pow({_c(DRAWN, OUT)}, 2.0) - {_r})"
def data():
    K3["back"], K3["jab"] = level(-5.5, -1), level(-8.8, gap=4); out = {}
    for name, fn, vec in (("third", third, K3), ("first", first, K1)):
        near = {}; out[name] = []
        for k in ("hold", "back", "jab"):
            s = fn(vec[k])
            lean = s["lean"]
            for q in ("R", "L", "lean"): near[q] = s[q] = euler(s[q], near.get(q, (0, 0, 0)))
            hand = np.array([0, -2., -1 if name == "third" else 0]); s["item"] = hand + FL * (lean @ np.array([0, 0, s["slide"]])); out[name].append(s)
    return out
def blend(h, b, j, w1=W1, w2=W2, f=lambda x: x):                 # one number of the three poses as one line of Molang
    h, b, j = (round(float(f(x)), 3) + 0. for x in (h, b, j)); return f"{h}" + (f" + {w1} * {round(b - h, 3)}" if abs(b - h) > .004 else "") + (f" + {w2} * {round(j - b, 3)}" if abs(j - b) > .004 else "")
def files():
    D = data(); va = vanilla()["a"]; P = {}; zero = [0.0, 0.0, 0.0]; bx, br = (13.5, -10.0, 12.0), (95.0, -45.0, 115.0)      # the vanilla first-person hand, which these are added to
    def build(name, tracks, moving):                             # tracks: bone -> channel -> (values of the three poses, what is taken off)
        bones = {}; van = va[name]["bones"]
        for b in {**tracks, **van}:
            for ch in {**tracks.get(b, {}), **van.get(b, {})}:
                o = van.get(b, {}).get(ch, zero); w = tracks.get(b, {}).get(ch)
                mine = [f"{blend(*(v[i] for v in w[0])) if moving else round(float(w[0][0][i]), 3) + 0.}{w[1][i]}" for i in range(3)] if w else zero
                bones.setdefault(b, {})[ch] = [f"{TAG} ? ({m}) : ({v})" for m, v in zip(mine, o)]
        P[name] = {"loop": True, **({"override_previous_animation": False} if "first" in name else {}), "bones": bones}
    less = lambda c: [f" - {x}" if x > 0 else f" + {-x}" if x < 0 else "" for x in c]; none, clear = [""] * 3, [" - this"] * 3; g = lambda k: [s[k] for s in D["third"]]; g1 = lambda k: [s[k] for s in D["first"]]
    for nm, m in (("animation.humanoid.melee_spear_hold", 0), ("animation.player.melee_spear_attack", 1)):
        build(nm, {"rightarm": {"rotation": (g("R"), clear)}, "leftarm": {"rotation": (g("L"), clear)}, "rightitem": {"position": (g("item"), none), "rotation": (g("lean"), none)}}, m)
    for nm, m in (("animation.player.first_person.melee_spear_hold", 0), ("animation.player.first_person.melee_spear_attack", 1)):
        build(nm, {"rightarm": {"position": (g1("pr"), less(bx)), "rotation": (g1("R"), less(br))}, "leftarm": {"position": (g1("pl"), none), "rotation": (g1("L"), none)}, "rightitem": {"position": (g1("item"), less((0, 0, -1.0))), "rotation": (g1("lean"), none)}}, m)
    rc = json.loads(json.dumps(vanilla()["r"]["controller.render.player.first_person"]))
    for pv in rc["part_visibility"]:
        for n, e in pv.items():
            if n != "*": pv[n] = f"{TAG} || ({e})"
    at = {held.A + "held": {"loop": True, "bones": {"held": {"position": [0, 24, 0]}, "model": {"position": [0, 0, round(-G2, 3)]}}}}      # fixed in the hand
    return {"animations/player_pitchfork.animation.json": {"format_version": "1.10.0", "animations": P}, "animations/held_pitchfork.animation.json": {"format_version": "1.10.0", "animations": at}, "render_controllers/player_pitchfork.render_controllers.json": {"format_version": "1.8.0", "render_controllers": {"controller.render.player.first_person": rc}}}
