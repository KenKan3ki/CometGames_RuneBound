"""Runebound Summoner (0.12.0): the five scroll icons, drawn by hand pixel by pixel like the staff (staff_hand.py).
art_icons.icon() uses these for the Summoner skills. Usage: python3 -I summoner_icons.py sheet.png"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from staff_hand import PAL, grid, build as staff

PAL.update({
    "w": "#1f4f86", "x": "#3f8fd0", "y": "#8fd4f4", "z": "#e0faff", "e": "#06121f",   # the spirit wolf
    "s": "#4a4950", "t": "#6f6e77", "q": "#9a99a3", "r": "#c3c2cb",                    # stone
    "k": "#2d5e22", "l": "#4f9a3a", "g": "#8ee070",                                    # leaves, moss
    "R": "#8f1d1d", "S": "#e8473c",                                                    # the target
    "F": "#c97a1a", "H": "#f6c040", "I": "#fff2a8",                                    # Empower's fire
    # 0.14.0: John's four new minions
    "A": "#3a0e08", "B": "#6e1c0e", "C": "#b8401a", "J": "#f08a1c", "K": "#ffd75a", "L": "#e2d6b0", "M": "#8f8366",   # Ember Imp
    "N": "#24407e", "O": "#5f93d8", "P": "#c4e2ff", "Q": "#ffffff",                                                    # Frost Sprite
    "T": "#24222c", "U": "#423f4c", "V": "#67637a", "W": "#36dcd8", "X": "#c2fffb",                                    # Rune Sentinel
})

ICONS = {
    # a spirit wolf's head, howling up at the top right, with blue fire for a mane
    "summon_wolf": [
        "................",
        "..........z.....",
        ".........zy.....",
        "....z...zyx.....",
        "...zy..yxxw.....",
        "...yxyyxxxw.....",
        "..yxxxxxxxxx....",
        "..yxxxexxxxxxz..",
        ".zyxxxxxxxxxxxy.",
        ".yxxxxxxxxwwwww.",
        "..yxxxxxxxw.....",
        "..zyxxxxxw......",
        "...yxxwww.......",
        "..zyxw..........",
        "..yz............",
        "................",
    ],
    # a wisp: a glowing seed in a cup of four leaves, on a short stem, with sparks
    "summon_wisp": [
        "................",
        "..3.............",
        ".343......3.....",
        "..3......343....",
        "..........3.....",
        ".....G222G......",
        "....G23432G.....",
        "..g.G23332G.g...",
        "..lgG22221Glk...",
        "...lkG111Gkl....",
        "....lkkkkkl.....",
        ".....lllll......",
        ".......k........",
        ".......k........",
        "......lk........",
        "................",
    ],
    # Command: a paw print sends a green arrow at a red target
    "command": [
        "...........RRR..",
        "..........RSSSR.",
        "......3333RSRSR.",
        ".........3RSSSR.",
        "........23.RRR..",
        ".......323......",
        "......32........",
        ".....32.........",
        "..x.32..........",
        ".x.x2...........",
        "..x.............",
        ".xxx............",
        ".xxxx...........",
        "..xx............",
        "................",
        "................",
    ],
    # Bolster: a big paw print with a fiery arrow rising out of it
    "bolster": [
        ".......II.......",
        "......IHHI......",
        ".....IHHHHI.....",
        "....IHFHHFHI....",
        ".......HH.......",
        "....yx.FF.yx....",
        "....xw....xw....",
        ".yx..........yx.",
        ".xw..yyxxxx..xw.",
        "....yxxxxxxx....",
        "...yxxxxxxxxx...",
        "...xxxxxxxxxw...",
        "....xxxxxxxw....",
        ".....wwwwww.....",
        "................",
        "................",
    ],
    # Stone Golem: a mossy stone head with glowing green eyes
    "stone_golem": [
        "................",
        "...gllgllllg....",
        "..lklkllkllkl...",
        "..rqqqqqqqqqqt..",
        "..qtttttttttts..",
        "..qtss3sss3sts..",
        "..qts323s323ts..",
        "..qtss3sss3sts..",
        "..qttttqqtttts..",
        "..qttttssttttts.",
        "..qtsssssssstts.",
        "..qts2s2s2s2tts.",
        "..qtsssssssssts.",
        "...ttttttttttt..",
        "....ssssssssss..",
        "................",
    ],
    # Ember Imp: a grinning red imp face between two bone horns, its hair a flame
    "summon_imp": [
        "................",
        ".M.....JK.....M.",
        ".LM...JKKJ...ML.",
        "..LM.JJKJJJ.ML..",
        "...LMJJJJJJML...",
        "...BBBBBBBBBB...",
        "..BCCCCCCCCCCB..",
        "..BCAKCCCCKACB..",
        "..BCJKCCCCKJCB..",
        "..BCCCCCCCCCCB..",
        "..BCAKAKAKAKCB..",
        "..BCCAAAAAACCB..",
        "...BCCCCCCCCB...",
        "....BBBBBBBB....",
        ".....A....A.....",
        "................",
    ],
    # Frost Sprite: an ice moth seen from the front, wings spread, with rune eyespots
    "summon_sprite": [
        "................",
        "...P........P...",
        "....P......P....",
        ".OOO.P.QQ.P.OOO.",
        "OPPOO.QeeQ.OOPPO",
        "OPWPOONQQNOOPWPO",
        "OPPPOONPPNOOPPPO",
        ".OOPOONPPNOOPOO.",
        "..OOO.NPPN.OOO..",
        ".OPPO.NPPN.OPPO.",
        "OPWPO..NN..OPWPO",
        "OPPPO..NN..OPPPO",
        ".OOO...PP...OOO.",
        ".......P........",
        "................",
        "................",
    ],
    # Thorn Guardian: an old stump face under a leafy crown, green eyes, a wild rose on its shield
    "thorn_guardian": [
        "....n..m..n.....",
        "...nmn.mm.nmn...",
        "..mnmmnmmnmmnm..",
        "..mmmmmmmmmmmm..",
        "...dccccccccd...",
        "...cbbbbbbbbc...",
        "...cb3bbbb3bc...",
        "...cb2abba2bc...",
        "...cbbbbbbbbc...",
        "...cbbbbbbbRSR..",
        "...cbabbbbaSRS..",
        "...cbbbbbbbbR...",
        "...cbabbabbbc...",
        "...ccbbbbbbcc...",
        "..aa.ab..ba.aa..",
        "................",
    ],
    # Rune Sentinel: a deepslate obelisk with a soul eye, stones orbiting it
    "rune_sentinel": [
        ".......X........",
        "......TWT.......",
        "..U...UVU...U...",
        ".UWU..TUT..UWU..",
        "..U..TTTTT..U...",
        "....TUVVVUT.....",
        ".U..TVXWXVT..U..",
        "UWU.TVWeWVT.UWU.",
        ".U..TVXWXVT..U..",
        "....TUVVVUT.....",
        "....TTTTTTT.....",
        "..U..TUWUT..U...",
        ".UWU..TUT..UWU..",
        "..U.TTTTTTT.U...",
        "...TUUWUWUUT....",
        "................",
    ],
}

def icon(skill_id): return grid(ICONS[skill_id])

if __name__ == "__main__":
    tiles = [("staff", staff("B"))] + [(k, icon(k)) for k in ICONS]
    sheet = Image.new("RGBA", (len(tiles) * 200 + 20, 230), (34, 36, 46, 255)); d = ImageDraw.Draw(sheet)
    for i, (k, im) in enumerate(tiles):
        big = im.resize((176, 176), Image.NEAREST); sheet.paste(big, (20 + i * 200, 40), big)
        d.text((22 + i * 200, 14), k, fill=(240, 240, 240))
    sheet.save(sys.argv[1] if len(sys.argv) > 1 else "/tmp/summoner_icons.png"); print("icons done")
