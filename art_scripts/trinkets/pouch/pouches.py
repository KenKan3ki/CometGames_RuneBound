"""The Trinket Pouch, four ideas. Letters = parts, iconkit.shade paints them."""
import sys; sys.path.insert(0, "/tmp/kit/scripts")
from iconkit import *
M = lambda kind, style, s: (kind, style, s.split())
MATERIALS.update({
 "velvet": M("matt","plain","#0b3038 #12505a #1b737a #2b9797 #4fbcb0 #92e0cd"),
 "velin":  M("matt","plain","#061b21 #0a262d #0e333b #143f48 #1b4d56 #235b64"),
 "gold2":  M("metal","plate","#752802 #b5620c #de9413 #efb81c #ffdb4d #fff6b0"),
 "tan":    M("matt","plain","#4a2412 #6f3a1c #99562a #bd7439 #d8954f #eebb7b"),
 "tand":   M("matt","plain","#341709 #4c2511 #6b371a #824623 #985730 #ab6a40"),
 "plum":   M("matt","plain","#2a1240 #452063 #65328b #8449ac #a56bca #cfa0e8"),
 "plumin": M("matt","plain","#170824 #210d33 #2c1244 #381854 #442064 #502a72"),
 "red2":   M("metal","plain","#5a0e1c #8e1c2c #c4343d #e65a55 #f79285 #ffd2c4"),
 "blue2":  M("metal","plain","#122a6b #1d479c #2f6fce #5a9cea #96c8f8 #def2ff"),
 "green2": M("metal","plain","#0d4a30 #17704a #289a66 #52c18a #92e0b4 #dcf8e6"),
 "strap":  M("matt","plain","#2b1a12 #41281b #5b3a27 #755036 #8f6748 #aa825e"),
 "cream":  M("matt","plain","#8a7350 #b09a70 #d0be94 #e6d8b4 #f5ecd2 #fffaec"),
})
# 1. velvet drawstring bag: gathered neck, gold cord with two ends hanging in front, a gold star sewn on
shade("pouch_1", """
................
...VV..VV.VV....
...VVVVVVVVVV...
....VVVVVVVV....
....GGGGGGGG....
....VVVVVVVGV...
...VVVVVVVVGVV..
..VVVVVVVVVVGVV.
.VVVVVVGGVVVGVV.
.VVVVVVGGVVVVVV.
.VVVVGGGGGGVVVV.
.VVVVVGGGGVVVVV.
.VVVVVGVVGVVVVV.
..VVVVVVVVVVVV..
...VVVVVVVVVV...
................""", V="velvet", G="gold2")
# 2. belt satchel: it sits on a belt, a light flap edged in gold that comes to a point, a round blue stone as the button
shade("pouch_2", """
................
SSSSSSSSSSSSSSSS
SSSSSSSSSSSSSSSS
.TTTTTTTTTTTTTT.
.TTTTTTTTTTTTTT.
.TTTTTTTTTTTTTT.
.GTTTTTTTTTTTTG.
.GGGTTTTTTTTGGG.
.DDGGGTTTTGGGDD.
.DDDDGGBBGGDDDD.
.DDDDDBBBBDDDDD.
.DDDDDBBBBDDDDD.
.DDDDDDBBDDDDDD.
.DDDDDDDDDDDDDD.
..DDDDDDDDDDDD..
................""", S="strap", T="tan", D="tand", B="blue2", G="gold2")
# 3. open bag, the trinkets look out of it: a ring, a feather, a gem
shade("pouch_3", """
.........FF.....
........FFF.....
.GGG....FFF.....
G...G..FFF......
G...G..FFF..BB..
G...G..FF..BBBB.
.GGG...FF..BBBB.
.PPPIIIFIIIIPPP.
.PPPPPPPPPPPPPP.
..CCCCCCCCCCCC..
..PPPPPPPPPPPP..
.PPPPPPPPPPPPPP.
.PPPPPPPPPPPPPP.
.PPPPPPPPPPPPPP.
..PPPPPPPPPPPP..
....PPPPPPPP....""", P="plum", I="plumin", C="gold2", G="gold2", F="cream", B="blue2")
# 4. coin purse: a gold frame with two balls that click shut, a round red body with three sewn-on studs
MATERIALS["rose"] = M("matt","plain","#3f0a16 #6b1423 #972435 #bf3b45 #dc6460 #f2a08c")
shade("pouch_4", """
................
......GG.GG.....
......GG.GG.....
....GGGGGGGG....
...GGRRRRRRGG...
..GGRRRRRRRRGG..
..GRRRRRRRRRRG..
.GGRRRRRRRRRRGG.
.RRRRRRRRRRRRRR.
.RRRRRRRRRRRRRR.
.RRGGRRGGRRGGRR.
.RRGGRRGGRRGGRR.
..RRRRRRRRRRRR..
..RRRRRRRRRRRR..
....RRRRRRRR....
................""", R="rose", G="gold2")
# the satchel while it's open in the bag screen: the game draws open_back, then the picked item, then open_front
MATERIALS["inside"] = M("matt","plain","#1c0c04 #241006 #2e160a #381c0d #422211 #4c2815")
shade("open_back", """
................
SSSSSSSSSSSSSSSS
SSSSSSSSSSSSSSSS
.TTTTTTTTTTTTTT.
.TTTTTTTTTTTTTT.
.IIIIIIIIIIIIII.
.IIIIIIIIIIIIII.
.IIIIIIIIIIIIII.
.IIIIIIIIIIIIII.
.IIIIIIIIIIIIII.
................
................
................
................
................
................""", S="strap", T="tan", I="inside")
shade("open_front", """
................
................
................
................
................
................
................
.GG..........GG.
.DDGG......GGDD.
.DDDDGGGGGGDDDD.
.DDDDDDBBDDDDDD.
.DDDDDBBBBDDDDD.
.DDDDDDBBDDDDDD.
.DDDDDDDDDDDDDD.
.DDDDDDDDDDDDDD.
..DDDDDDDDDDDD..""", D="tand", G="gold2", B="blue2")
