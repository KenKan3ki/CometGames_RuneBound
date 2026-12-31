"""How each object arrives, moves and leaves. Bone names are its own, so one clip ("props") serves them all.
Molang strings; ev() works the same strings out in Python for the previews."""
import math, re
T = "query.life_time"
def S(d, n): return f"math.clamp(({T} - {d:.2f}) / {n:.2f}, 0.0, 1.0)"
def out(d, n): return f"(1.0 - math.pow(1.0 - {S(d, n)}, 3))"                       # quick, then settles
def fall(d, n): return f"(1.0 - math.pow({S(d, n)}, 2))"                            # 1 -> 0, faster and faster
def sin(f, p=0): return f"math.sin({T} * {f} + {p})"
def ring(d, f=2200, n=.45): return f"math.sin(({T} - {d:.2f}) * {f}) * math.pow(1.0 - {S(d, n)}, 2) * {S(d, .01)}"   # shivers after it hits
A = {}
def bone(name, **k): A[name] = k
# Rally Banner: the spear comes down out of the air and sticks; the cloth swings after it
bone("bn_pole", position=[0, f"70.0 * {fall(0, .16)}", 0], rotation=[f"3.0 * {ring(.16)}", 0, f"5.0 * {ring(.16, 1700)}"])
for i in range(4): bone(f"bn_c{i}", rotation=[f"{(3, 5, 6, 8)[i]}.0 * {sin(170, -55 * i)} - {(6, 2, 0, 0)[i]}.0 - 26.0 * {ring(.18 + .05 * i, 420, 1.1)}", 0, f"1.2 * {sin(110, -40 * i)}"])
bone("bn_rag", rotation=[0, f"22.0 * {sin(260)} - 20.0", f"9.0 * {sin(330, 60)}"])
# Stone Bastion: every merlon shoulders up out of the ground, not in order
for i in range(10): d = (i * 7 % 10) * .03; bone(f"bs{i}", position=[0, f"-34.0 + 34.0 * {out(d, .24)} + 1.6 * {ring(d + .16, 700, .3)}", 0])
# Straw Decoy: dropped, rocks on its post, then keeps nodding and waving at them
bone("dc_post", position=[0, f"22.0 * {fall(0, .16)}", 0], rotation=[f"12.0 * {ring(.16, 640, 1.0)} + 1.5 * {sin(120)}", f"6.0 * {sin(70)}", f"3.0 * {sin(95, 40)}"])
bone("dc_body", rotation=[0, f"9.0 * {sin(130)}", f"3.0 * {sin(165, 20)}"]); bone("dc_head", rotation=[f"8.0 * {sin(210)}", f"16.0 * {sin(90, 50)}", f"5.0 * {sin(150, 90)}"])
bone("dc_al", rotation=[0, f"10.0 * {sin(170, 30)}", f"14.0 * {sin(230)}"]); bone("dc_ar", rotation=[f"10.0 * {sin(260, 90)}", f"14.0 * {sin(200)}", f"-16.0 * {sin(230, 40)}"]); bone("dc_cape", rotation=[f"8.0 + 9.0 * {sin(190, 20)}", 0, f"3.0 * {sin(140)}"])
# Caltrops: thrown from the hand, tumbling, one after the other
for i, (x, z) in enumerate(((0, -2), (15, -8), (-13, -12), (9, 13), (-16, 7), (2, -19), (-4, 19), (21, 6), (-7, 4))): d = i * .025; bone(f"ct{i}", position=[f"{-x * .8:.1f} * {fall(d, .22)}", f"20.0 * {fall(d, .22)} + 5.0 * math.sin(180.0 * {S(d + .22, .12)})", f"{-z * .8:.1f} * {fall(d, .22)}"], rotation=[f"(1.0 - {S(d, .34)}) * 540.0", 0, f"(1.0 - {S(d, .34)}) * 360.0"])
# Net: opens in the air, drops, and jerks while something fights it
bone("nt_top", position=[0, f"34.0 * {fall(0, .20)} + 0.7 * {sin(620)} * {sin(190)}", 0], scale=[f"0.25 + 0.75 * {out(0, .18)}", f"0.5 + 0.5 * {out(.08, .16)}", f"0.25 + 0.75 * {out(0, .18)}"], rotation=[f"2.0 * {sin(510)} * {sin(170, 60)}", 0, f"2.0 * {sin(560, 40)} * {sin(150)}"])
# Bear Trap: the jaws follow the script (pitch = how far shut, 0 to 78)
bone("bt_a", rotation=["-variable.jaw", 0, 0]); bone("bt_b", rotation=["variable.jaw", 0, 0]); bone("bt_pan", position=[0, "-0.012 * variable.jaw", 0])
bone("hh_rib", rotation=[f"12.0 * {sin(700)}", 0, f"14.0 * {sin(560, 50)}"])
# Beacon of Hope: the crook grows, the lantern swings, the sun breathes, its rays turn both ways
bone("hb_lan", rotation=[f"5.0 * {sin(95)}", 0, f"4.0 * {sin(70, 60)}"]); bone("hb_sun", rotation=[f"{T} * 40.0", f"{T} * 70.0", 0], scale=f"1.0 + 0.12 * {sin(180)}"); bone("hb_ring", rotation=[0, f"{T} * 25.0", f"{T} * 45.0"], scale=f"{out(.2, .4)} * (1.0 + 0.06 * {sin(180, 40)})"); bone("hb_ring2", rotation=[0, f"-{T} * 25.0", f"-{T} * 60.0"], scale=f"{out(.3, .4)} * 0.86")
# Frozen Tomb: the block freezes from the floor up, then crystals push out round it
bone("ft_core", scale=[1, f"0.02 + 0.98 * {out(0, .22)}", 1]); bone("ft_top", scale=f"0.02 + 0.98 * {out(.16, .16)}")
for i in range(6): bone(f"ft{i}", scale=[f"0.3 + 0.7 * {out(.06 + .04 * i, .16)}", f"0.02 + 0.98 * {out(.06 + .04 * i, .18)}", f"0.3 + 0.7 * {out(.06 + .04 * i, .16)}"])
# Sword Wall: five blades out of the sky, left to right, each one rings when it hits
for i in range(5): d = .07 * i; bone(f"sk{i}", position=[0, f"-3.0 + 3.0 * {out(d + .18, .12)}", 0]); bone(f"sx{i}", position=[0, f"120.0 * {fall(d, .20)}", 0], rotation=[f"5.0 * {ring(d + .20, 2600)}", 0, f"3.0 * {ring(d + .20, 2100)}"])
# Bone Prison: comes up open, then the ribs close and the jaw snaps
bone("bp_up", position=[0, f"-46.0 + 46.0 * {out(0, .20)}", 0])
for i in range(5):
    for b, s in (("l", 1), ("r", -1)): bone(f"bp{b}{i}", rotation=[0, 0, f"{-34 * s}.0 * (1.0 - {out(.10 + .03 * i, .16)}) + {s} * 1.5 * {sin(400, 70 * i)} * {sin(130)}"])
bone("bp_skull", rotation=[f"-30.0 * (1.0 - {out(.18, .14)}) + 4.0 * {sin(150)}", f"7.0 * {sin(85)}", 0]); bone("bp_tail", rotation=[f"6.0 * {sin(200)}", f"16.0 * {sin(240)}", 0])
# Bone Wall: from the middle outwards, the cross bones last
for i in range(7): d = .05 * abs(i - 3); bone(f"bw{i}", position=[0, f"-40.0 + 40.0 * {out(d, .22)}", 0], rotation=[0, 0, f"5.0 * {ring(d + .16, 900, .3)}"])
bone("bw_sp", position=[0, f"-30.0 + 30.0 * {out(.16, .16)}", 0])

# The Wild Hunt: a gallop (two beats a second and a half), and wings that beat and glide
G = 830
bone("hw", position=[0, f"2.2 * {sin(G, 40)} + 1.0", 0], rotation=[f"9.0 * {sin(G, -50)}", 0, f"3.0 * {sin(G / 2)}"])
bone("hw_ch", rotation=[f"-7.0 * {sin(G, 30)}", 0, 0]); bone("hw_hp", rotation=[f"14.0 * {sin(G, 20)}", 0, 0]); bone("hw_nk", rotation=[f"-8.0 * {sin(G, -20)} + 6.0", 0, 0]); bone("hw_hd", rotation=[f"6.0 * {sin(G, 10)} - 2.0", f"5.0 * {sin(140)}", 0]); bone("hw_jw", rotation=[f"9.0 + 7.0 * {sin(G, 90)}", 0, 0])
bone("hw_t1", rotation=[f"10.0 * {sin(G, -80)}", f"8.0 * {sin(300)}", 0]); bone("hw_t2", rotation=[f"14.0 * {sin(G, -130)}", f"12.0 * {sin(300, -60)}", 0])
for s, p in (("l", 0), ("r", 38)):
    bone(f"hw_f{s}", rotation=[f"48.0 * {sin(G, 200 + p)} - 6.0", 0, 0]); bone(f"hw_g{s}", rotation=[f"34.0 + 34.0 * {sin(G, 110 + p)}", 0, 0])
    bone(f"hw_b{s}", rotation=[f"46.0 * {sin(G, 20 + p)}", 0, 0]); bone(f"hw_c{s}", rotation=[f"14.0 + 32.0 * {sin(G, -70 + p)}", 0, 0])
for s, k in (("l", -1), ("r", 1)): bone(f"hk_w{s}", rotation=[0, 0, f"{k} * (8.0 + 34.0 * {sin(620)})"]); bone("hk_wm" if s == "l" else "hk_wn", rotation=[0, 0, f"{k} * (26.0 * {sin(620, -70)})"])
bone("hk", position=[0, f"-1.4 * {sin(620)}", 0], rotation=[f"3.0 * {sin(620, 40)}", 0, f"6.0 * {sin(110)}"]); bone("hk_tl", rotation=[f"8.0 * {sin(620, 90)}", 0, 0])

import anims_b; A.update(anims_b.A)                                                       # 0.72.0
SPIN = dict(holy_hammer=-900, boulder=860, **anims_b.SPINX); SPINZ = anims_b.SPINZ                                            # degrees a second round x, on the "spin" bone
FLY = ("bolt_wheel", "bolt_shard", "bolt_star", "bolt_quill", "smite_sun", "sour_note", "bone_spear", "throwing_knife", "spirit_head", "iron_hook")   # leave your hand: small and low right at first, full size after a tenth of a second
SINK = ("stone_bastion", "sword_wall", "bone_prison", "bone_wall", "caltrops", "rally_banner", "grave_hands")      # leave into the ground; the others shrink like the older models
def ev(x, t, **v):
    if not isinstance(x, str): return x
    x = x.replace("query.life_time", "T_").replace("variable.", "v_").replace("math.", "m_")
    return eval(x, {"T_": t, "m_sin": lambda a: math.sin(math.radians(a)), "m_cos": lambda a: math.cos(math.radians(a)), "m_pow": lambda a, b: a ** b if a >= 0 else 0, "m_clamp": lambda a, b, c: min(c, max(b, a)), "m_max": max, "m_min": min, **{"v_" + k: w for k, w in v.items()}})
def pose(t, name="", **v):
    p = {b: {k: ([ev(q, t, **v) for q in e] if isinstance(e, list) else [ev(e, t, **v)] * 3) for k, e in c.items()} for b, c in A.items()}
    if name in SPIN or name in SPINZ: p["spin"] = {"rotation": [SPIN.get(name, 0) * t, 0, SPINZ.get(name, 0) * t]}
    return p
