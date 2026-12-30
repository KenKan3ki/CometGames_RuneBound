#!/usr/bin/env python3
"""The 50 scroll pictures of batch 1 (Runebound 0.26.0). Frame, inks and class colours come from the bedrock-mob skill's scrolls20.py.
python3 scrolls50.py OUT   writes OUT/<id>.png. One letter = one ink, '.' = paper, 14 x 14."""
import sys, glob, os
B = glob.glob("/root/.claude/skills/synced/*/bedrock-mob")[0]; sys.path.insert(0, B + "/examples/rpg_items")
import items as T, scrolls20 as S
CLS = {"runecaster": "ice_lance magic_missile gust frost_armor fireball", "berserker": "headbutt blood_taste hew rough_landing bull_rush",
 "nightblade": "quick_stab throwing_knife tumble sand_in_eyes low_blow", "falconer": "crippling_arrow quick_draw disengage marked_prey eagle_eye",
 "bulwark": "shield_bash brace hook_chain crater interpose", "binder": "fetch guard_spot spirit_bolt blood_bond swap_places",
 "minstrel": "sour_note song_of_stone quick_tempo startle lullaby", "lightbearer": "blessing radiant_beam purify penance prayer",
 "duelist": "riposte pommel_strike side_step low_sweep skewer", "gravecaller": "grave_chill bone_shield corpse_burst grave_hands shadow_bolt"}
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
