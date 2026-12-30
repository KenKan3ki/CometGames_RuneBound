"""Seven crops, four stages each, 16 x 16 and flat like Mojang's. Drawn as shapes: l = leaf, s = stem (their greens are painted: lighter tips, darker below, broken up both ways), other letters = fruit, exact colours."""
from pathlib import Path; from PIL import Image; from paint import _h
G = {"tomato": "#6bb236 #4c9430 #35752b #24581f", "lettuce": "#a5d653 #7fbf3f #5da336 #41812f", "onion": "#6fae5a #4f9150 #3a7547 #285737", "corn": "#56a52c #418a28 #2c6e28 #1f5522",
     "chili": "#4c9a3c #37803a #286636 #1b4a2b", "rice": "#a3c95c #7bab46 #588c3c #3c6c33", "strawberry": "#61ae3c #468f35 #32732f #225625"}
G = {k: v.split() for k, v in G.items()}
P = {"tomato": dict(a="#f2705a", b="#d8352a", c="#b0221f", d="#7e1518", g="#a9c653", h="#7fa63c", i="#5a8330", y="#f0c93a", o="#e58a35"),
     "lettuce": dict(a="#e3f3a6", b="#c4e57c", w="#f2f7d2"),
     "onion": dict(a="#f0c98a", b="#d89a4c", c="#b26f2f", d="#7f4a22", w="#efe6cf", v="#d7cba8"),
     "corn": dict(a="#f8e08a", b="#eabf48", c="#c8902c", d="#a8721c", t="#cfae5e", u="#a88644", y="#8fc558", z="#6fa945"),
     "chili": dict(a="#f0604a", b="#cf231f", c="#a1161b", d="#6f0f18", g="#8fc04a", h="#649a38", w="#f1efdf"),
     "rice": dict(a="#f3e4b0", b="#e0c57c", c="#bf9c52", d="#94743a", g="#c9cf74"),
     "strawberry": dict(a="#f5836f", b="#e03a34", c="#b82029", d="#84141f", w="#fbf8ea", y="#f0cf4a", g="#c9d98a", h="#a3c063")}
S = {}
S["tomato"] = ["""
...l.....l......
..ll..l..ll..l..
...sll....sll...
...s.s....s.s...
""", """
......l.........
..l..ll....l....
.lll.sl..l.ll...
..lsll.l.lls.ll.
.l.sl..ll.sll.l.
...s.l.sl.s.l...
..ls.lls..sl....
...s..s...s.....
""", """
.......l........
..l...lll...l...
.lll.lsl..lll...
..lsll.sll.ls.l.
.llsygls.lllsll.
.l.shi.sgh.ls.l.
..lsl.lshill.ghl
.llslllsl.lsshi.
..lsgh.sll.lsl..
...shils..l.s...
...sl..s....s...
...s...s....s...
""", """
.......l.....l..
..ll..lll...ll..
.lllllsl.l.lll..
..lsabls.llls.l.
.llsbclsablls.l.
.l.sl.lsbcllabl.
.ablls.sll.lbcl.
.bcllsls.llls.l.
..lsl.lsab.llll.
.l.sablsbcl.s.l.
..lsbcllsl.absl.
.llslll.s.lbcs..
..ls..l.sl.lsl..
...s....s...s...
"""]
S["lettuce"] = ["""
....l.....l.....
...ll..l.ll..l..
....s.ll..s.ll..
""", """
...l......l.....
..lll.l..lll.l..
..lllll.llllll..
...ls.l..lsl....
""", """
..l.l......l.l..
.lllll.l..lllll.
.lblll.ll.llbll.
llllbllllllblll.
.lllllllllllllll
..lsll.ll.lsl.l.
""", """
...ll......lll..
..lbll.ll.lbbll.
.lbabl.lllbabbl.
.llbabllbllabbll
lblabbllbblbabl.
llbbbllbabllblbl
.lllbllllbllllll
..llll.llll.ll..
"""]
S["onion"] = ["""
..l....l....l...
..l...l.....l...
..s....s....s...
""", """
..l....l........
..l..l.l....l...
.l.l.l.l.l..l...
.l.l..ll.l.l.l..
..ls..s...sl.l..
..s...s....ls...
..s...s....s....
""", """
...l...l....l...
.l.l...l.l..l.l.
.l.l.l.l.l..l.l.
.l.ll..ll..ll.l.
..lls.l.ll.l.ll.
..lsl..lsl..lls.
..ls...lsl..ls..
...s...ls...ls..
..bc...bcc..bc..
""", """
...........l....
..l...l....l..l.
..l.l.l.l..l..l.
.ll.l..ll.l..ll.
.l..l..l..l.l.l.
.ll.ll.ll.ll.ll.
..ll.l.l.l.l.l..
..lls..ll..lll..
...ls..ls..lsl..
...ls..ls...ls..
..bbs..sbb.bbs..
.babbc.bbcbabbc.
.bbccd.bccbbccd.
"""]
S["corn"] = ["""
.....l..........
...l.l...l..l...
...sl..l.s.l....
...s...l.s.s....
""", """
.......l........
...l...l....l...
.l.l.l.sl...l.l.
.l.s.l.s.l.ls.l.
..ls..ls.l.lsl..
...sl..sl...s.l.
.l.sl..s..l.s...
..ls..ls...ls...
...s...s....s...
""", """
.......t........
...t...ut...t...
...u.l.s....u.l.
.l.sl..sl.l.sl..
..lsl.ls.l.lsl..
.l.s.l.syl..s.l.
l.lyl.lsyz.lsyl.
..lyzl.syzl.syz.
.l.yzls.yl.lsyz.
..lsyl.sl.l.sy.l
.l.sl.lsl..lsl..
..ls..lsl...sl..
...s...s....s...
""", """
.......t........
......tut...t...
...t...u...tu...
..tu.l.sl...ut..
...s.l.sabl.sl..
.l.sl.lsbacls.l.
l.lsablsabcl.sab
.l.sbacsbac.lsba
..lsabc.bcl.lsab
.l.sbacsyl.l.sba
..lsbcl.sl..lsbc
.l.syl.ls.l..syl
..ls..lsl..l.s..
.l.sl..sl...ls..
...s...s.....s..
"""]
S["chili"] = ["""
....l....l......
..l.l..l.l..l...
...s....sl.l....
...s....s..s....
""", """
.......l........
..l...ll...l....
..ll.l.l..ll.l..
.l.sl.sl.l.sll..
..lsl.s.ll.s.l..
...s.lsl..ls....
...s..s....s....
""", """
.....l....l.....
..l.lll..ll..l..
.lll.sl.lwl.lll.
..lswl.lls.lsl..
.llslllgs.llsgl.
..lsgl.hslg.sh..
.l.shllls.hlsl..
..lsl.g.sl..s.l.
...s.lhls..ls...
...s..l.s...s...
""", """
....l.....l.....
...ll.ll.lll....
.l.llsl.ll.l.ll.
.lll.sllls.llll.
..lsl.asll.asl..
.llsa.bsal.bsal.
.l.sbllcbllcsbl.
.a.sclld.cl.dcl.
.blsd.lsadl.sd..
.clsl.alblllsla.
.d.sl.blclls.lb.
...s.lcld.ls..c.
..ls..d.s.ls..d.
...s....s..s....
"""]
S["rice"] = ["""
...l...l...l....
..l..l.l.l..l...
..s..s.s.s..s...
""", """
.......l........
..l.l..l..l..l..
..l.l.l..l.l.l..
.l..ls.l.l.ls.l.
.l.ls..sl..ls.l.
..lsl.ls.l.s.l..
..s.s.s.s..ss...
""", """
.....l.....l....
..l...l.l...l...
..l.l.l.l.l.l.l.
.l..gl..lgl..lg.
.l.lgsl.lsg.ls.g
.l.l.sl.sl.lsl.l
..lsl.lsl.l.s.l.
.l.sl.ls.ls.sl..
..lsls.sl.lsl.l.
...sls.s.l.sl...
...s.s.s..ls.s..
""", """
......ab........
..ab.a..b..ab...
.a..bl.l.ba..b..
.b.lal.sla.l.ab.
a.l.b.ls.b.la.ac
b.lac.lsla.lb..b
c.sbll.s.bclsal.
.lscl.ls.l.csbl.
.ls.sl.sl.ls.cl.
..sl.sls.l.sl.l.
.lsl.s.sls.s.ls.
..s.ls.s.sls.l..
..sls..sls.sls..
..s.s..s.s.s.s..
"""]
S["strawberry"] = ["""
...l......l.....
..lll..l.lll.l..
...s..lll.s.lll.
""", """
..l......l......
.lll..l.lll..l..
.lsl.lll.sl.lll.
..s.l.sl.sll.s..
..sl..s..s...s..
""", """
...l.....l......
..lll.l.lll..l..
.lllllllslllwll.
.lwllslslwllyll.
..sllwllsll.lsl.
.l.sgl.l.sghls..
...sh...s.h.s...
""", """
...l......l.....
..lll.l..lll.l..
.llsllll.lsllll.
.lllslwllllslll.
.abllsllablsll..
.bclab.lbclsabl.
.cd.bcsl.d.sbcl.
..s.cd.s..s.cd..
"""]
def grow(name, k):
    rows = S[name][k].strip("\n").split("\n"); assert all(len(r) == 16 for r in rows), (name, k, [(i, len(r)) for i, r in enumerate(rows) if len(r) != 16]); H = len(rows); im = Image.new("RGBA", (16, 16)); g = {(x, y): c for y, r in enumerate(rows) for x, c in enumerate(r) if c != "."}
    for (x, y), c in g.items():
        if c in "ls":
            t = 1.0 + 1.1 * y / max(1, H - 1) + (_h(x, y, k * 7 + len(name)) - .5) * 2.0
            if (x, y - 1) not in g: t -= .8
            if g.get((x, y - 1)) in P[name]: t += .5
            if c == "s": t += .9
            h = G[name][max(0, min(3, round(t)))]
        else: h = P[name][c]
        im.putpixel((x, 16 - H + y), tuple(bytes.fromhex(h[1:])) + (255,))
    return im
if __name__ == "__main__":
    Path("out/crops").mkdir(parents=True, exist_ok=True)
    for n in S:
        for k in range(4): grow(n, k).save(f"out/crops/mcrpg_{n}_stage_{k}.png")
