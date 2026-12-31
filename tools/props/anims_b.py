"""0.72.0: how the models of models_b.py move. anims.py takes these bones into its own list."""
from anims import S, T, out, sin
A = {}
def bone(name, **k): A[name] = k
# Arcane Bolt
bone("a1_orb", rotation=[0, 0, f"{T} * -620.0"])
bone("a2_wheel", rotation=[0, 0, f"{T} * 420.0"]); bone("a2_sign", scale=f"1.0 + 0.10 * {sin(900)}")
bone("a4_r1", rotation=[f"{T} * 300.0", f"{T} * 420.0", 0]); bone("a4_r2", rotation=[f"{T} * -540.0", 90, 0]); bone("a4_heart", rotation=[f"{T} * 200.0", f"{T} * 330.0", 0], scale=f"1.0 + 0.14 * {sin(1000)}"); bone("a4_tail", rotation=[0, 0, f"{T} * 500.0"])
# Smite
bone("b1_rays", rotation=[0, 0, f"{T} * 200.0"]); bone("b1_heart", rotation=[f"{T} * 160.0", f"{T} * 240.0", 0], scale=f"1.0 + 0.10 * {sin(900)}"); bone("b1_tail", rotation=[0, 0, f"{T} * -300.0"])
# Sour Note: it staggers, and its flag flaps
bone("b2_note", rotation=[f"14.0 * {sin(700)}", f"24.0 * {sin(520, 40)}", f"22.0 * {sin(610)}"], scale=f"1.0 + 0.12 * {sin(1500)}"); bone("b2_flag", rotation=[0, f"26.0 * {sin(900)}", f"8.0 * {sin(800, 60)}"]); bone("b2_bit", position=[f"0.8 * {sin(700)}", f"1.0 * {sin(560, 90)}", 0], rotation=[0, 0, f"{T} * 300.0"])
# Throwing Knife: the ribbon follows late
bone("b4_r1", rotation=[f"-46.0 + 10.0 * {sin(1300)}", 0, 0]); bone("b4_r2", rotation=[f"-40.0 + 24.0 * {sin(1300, -80)}", 0, 0])
# Grave Hands: burst out open, hang a moment, then every finger closes on its own beat
bone("b5", position=[0, f"-19.0 + 19.0 * {out(0, .16)}", 0])
for s, p in (("l", 0), ("r", .05)):                       # z turns: + opens away from the mob, - closes on it
    bone(f"b5{s}w", rotation=[f"6.0 * {sin(420, 200 * p)} * {S(.4, .2)}", 0, f"26.0 * (1.0 - {out(.14 + p, .16)}) - 16.0 * {out(.18 + p, .14)}"])
    for i in range(4): d = .16 + p + .025 * i; bone(f"b5{s}{i}", rotation=[0, 0, f"16.0 - 62.0 * {out(d, .13)} + 5.0 * {sin(500, 70 * i)} * {S(.4, .2)}"]); bone(f"b5{s}{i}t", rotation=[0, 0, f"8.0 - 58.0 * {out(d + .04, .13)}"])
    bone(f"b5{s}h", rotation=[0, 0, f"-44.0 * {out(.2 + p, .14)}"])
# Snare Trap: the script shuts it (pitch, 0 to 76, like the Bear Trap)
J = "variable.jaw / 76.0"
bone("b6_n", scale=[f"1.0 - 0.30 * {J}", 1, f"1.0 - 0.30 * {J}"], rotation=[0, f"40.0 * {J}", 0]); bone("b6_up", position=[f"2.0 * {J}", f"9.0 * {J}", 0], rotation=[0, 0, f"-9.0 * {J} + 3.0 * {sin(900)} * {J}"])
for i in range(4): bone(f"b6_b{i}", rotation=[0, 0, f"{(8, 18, 20, 18)[i]}.0 * {J} + 1.5 * {sin(120, -50 * i)} + 4.0 * {sin(900, -40 * i)} * {J}"])
# Spirit Bolt: snap, snap
bone("b8_head", rotation=[f"7.0 * {sin(760)}", 0, f"6.0 * {sin(380)}"]); bone("b8_jaw", rotation=[f"14.0 + 18.0 * {sin(1180)}", 0, 0])
for i in range(6): bone(f"b8_f{i}", rotation=[f"8.0 * {sin(1000, 75 * i)}", 0, f"7.0 * {sin(800, 50 * i)}"])
SPINZ = dict(bolt_shard=430, bolt_quill=560, bone_spear=300)               # degrees a second round the way it flies, on the "spin" bone
SPINX = dict(throwing_knife=-1300)
