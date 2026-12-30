#!/usr/bin/env python3
"""The 50 scroll pictures of batch 4 (Runebound 0.39.0). Frame, inks and class colours come from the bedrock-mob skill's scrolls20.py.
python3 scrolls50.py OUT   writes OUT/<id>.png. One letter = one ink, '.' = paper, 14 x 14."""
import sys, glob, os
B = glob.glob("/root/.claude/skills/synced/*/bedrock-mob")[0]; sys.path.insert(0, B + "/examples/rpg_items")
import items as T, scrolls20 as S
CLS = {'runecaster': 'thunder_orb tornado arcane_barrage spell_mirror elemental_surge lava_fissure',
 'duelist': 'iron_will flurry blade_dance executioners_cut battle_focus thousand_cuts',
 'berserker': 'undying_rage felling_blow seismic_jump open_wounds warpath axe_storm',
 'bulwark': 'oath earthbind vengeful_roar stampede guardians_vow',
 'nightblade': 'toxic_bloom marked_for_death knife_rain ghost_step razor_bloom assassinate',
 'falconer': 'heartseeker explosive_bolt suppressing_fire hunting_ground sky_volley',
 'minstrel': 'swan_song song_focus sonic_boom puppet_dance song_frost crescendo',
 'lightbearer': 'cleansing_wave martyr halo pillars_of_dawn resurrection',
 'gravecaller': 'soul_chain spirit_walk doom consume_the_dead soul_barrage'}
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
