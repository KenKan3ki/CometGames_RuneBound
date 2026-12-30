#!/usr/bin/env python3
"""The 50 scroll pictures of batch 2 (Runebound 0.27.0). Frame, inks and class colours come from the bedrock-mob skill's scrolls20.py.
python3 scrolls50.py OUT   writes OUT/<id>.png. One letter = one ink, '.' = paper, 14 x 14."""
import sys, glob, os
B = glob.glob("/root/.claude/skills/synced/*/bedrock-mob")[0]; sys.path.insert(0, B + "/examples/rpg_items")
import items as T, scrolls20 as S
CLS = {'runecaster': 'water_jet static_step chain_lightning arcane_shield earth_spike',
 'duelist': 'heavy_landing twin_cut guard_stance blade_rush adrenaline',
 'berserker': 'pain_into_power double_axe bone_crack reckless_swing ground_rip',
 'bulwark': 'iron_skin upheaval retaliate steadfast shieldbreaker',
 'nightblade': 'cat_landing poisoned_blade pickpocket quickening fresh_trail',
 'falconer': 'rolling_landing smoke_arrow hunters_rhythm call_hawk ricochet_shot',
 'lightbearer': 'soft_light binding_light lasting_light turn_undead last_rites',
 'minstrel': 'song_of_tides grace_note power_chord song_of_road metronome',
 'binder': 'loyal_shield mend_pack soft_perch sacrifice thorn_leash',
 'gravecaller': 'feast life_tap dark_command plague_touch soul_swap'}
ORDER = [n for v in CLS.values() for n in v.split()]
for c, v in CLS.items():
    for n in v.split(): T.OF[n] = c
A = {}
def art(n, rows, mirror=False):
    r = rows.split()
    if mirror: r = [x + x[::-1] for x in r]
    if len(r) != 14 or any(len(x) != 14 for x in r):
        print("SIZE", n, len(r), [(i, len(x)) for i, x in enumerate(r) if len(x) != 14]); r = [(x + "." * 14)[:14] for x in (r + ["." * 14] * 14)[:14]]
    A[n] = " ".join(r)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "pictures.py")).read())
if __name__ == "__main__":
    O = sys.argv[1]; os.makedirs(O, exist_ok=True); miss = set(ORDER) ^ set(A)
    if miss: print("MISSING", miss)
    for n, a in A.items(): S.scroll(n, a).save(f"{O}/{n}.png")
    print(len(A), "drawn")
