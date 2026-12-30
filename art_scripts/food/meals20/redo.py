"""3 Calamari Wrap and 5 Tongue Taco again, after photos of real ones. Wrap: pale flour tortilla with toasted spots, cut, the filling shows in the cut face, thin rolled rim.
Taco: the far side of the tortilla shows behind the filling; chopped meat, white onion, cilantro, lime."""
from meals import meal, det, build, R, I
import new
R["i"]="#4a211c #84433a #6c352c #9c5547 #b96e5c #d48f7a #eebca8".split()   # tongue, cooked
R["j"]="#2c5a14 #5c9a22 #4c861c #74b42e #94cc48 #bce078 #e6f6b8".split()   # lime
R["a"]="#7a3c08 #c47a1e #a8620f #d8902c #eeae48 #fbcb72 #ffe8ac".split()   # fried squid, lighter than the onion rings
WRAPS=["wrap_2","wrap_4","wrap_3"]; TACOS=["taco_5","taco_7","taco_6"]
# 1: half a wrap standing on its end, cut on a slant
meal("wrap_1","""
......bbbbbb....
....bbLLLTLbbb..
...bLaaaLLaaLbb.
..bLaaLaaTaLaLb.
..bLaLLLaLaLaLb.
..bLaaLaaLaaaLb.
..bLLaaaLTTLLLb.
..bbLLTTLLLLLbb.
..bbbbLLLLLbbbb.
...bbbbbbbbbbb..
...bbbbbbbbbbb..
...bbbbbbbbbbb..
....bbbbbbbbbb..
....bbbbbbbbb...
....bbbbbbbbb...
.....bbbbbbb....
""","""
......445554....
....45......544.
...4..........41
..5............1
..5............1
..5............1
..5............1
..43..........10
..3454.....3210.
...23333333221..
...35554443321..
...35554443321..
....5544443321..
....554444321...
....354443321...
.....0000000....
""")
# 2: two halves, one leaning on the other, like the photo
meal("wrap_2","""
......bbbbbb....
....bbLLLLLbb...
...bLaaaaLTTLb..
...bLaLLaLTTLb..
...bLaLLaLLLLb..
...bbaaaaTTLbb..
...bbbLLLLLbbb..
....bbbbbbbbbb..
.bbbbbbbbbbbbbb.
bLLLbbbbbbbbbbbb
baaaLbbbbbbbbbbb
baLaLbbbbbbbbbbb
baLaTbbbbbbbbbbb
baaaTbbbbbbbbbb.
.bLLbbbbbbbbb...
..bbbbbbb.......
""","""
......455543....
....453344442...
...545543254321.
...5550024543.1.
...545002233321.
...43322154321..
...3553222210...
....5544432210..
.55333332211100.
5543.65555544431
555325555544442.
55035555554443..
54035455544433..
543324544443321.
.4323443332210..
..0000000.......
""")
# 3: the open end up, the lower half in checked paper
meal("wrap_3","""
....aaaa...L....
...aa..aaaaaa...
...a...aaa..aa..
..Laa.aaLa...a..
..bLaaaTLaa.aaL.
..bbLLTTLLaaabb.
..bbbbLLLLLbbbb.
..bbbbbbbbbbbEE.
..bbbbbbbbbEEXX.
...bbbbbbEEXXEE.
...EbbbEEXXEEXX.
...XEEEXXEEXXE..
...EXXEEXXEEXX..
....XEEXXEEXX...
....EXXEEXXEE...
.....EEXXEEX....
""","""
....5544...3....
...54..3555443..
...5...4454..3..
..544.4444...2..
..5543334443321.
..5544534324421.
..6554445442221.
..655554443321..
..65555444321...
...55544322..1..
....55432....1..
.............0..
...4.........0..
....4.......0...
....3.......0...
.....0000000....
""")
# 4: one fat half lying on the slant, cut end towards you
meal("wrap_4","""
...........bbb..
.........bbbbbb.
.......bbbbbbbbb
.....bbbbbbbbbbb
....bbbbbbbbbbbb
..bbbbbbbbbbbbbb
.bLLLbbbbbbbbbb.
bLLaaaLbbbbbbb..
bLaaaaaLbbbbbb..
baaLLaaTbbbbb...
baaLLaaTbbbbb...
bLaaaaTTbbbb....
.bLaaaLLbbb.....
.bbLLLLbbb......
...bbbbbb.......
....bbbb........
""","""
...........554..
.........555443.
.......655544431
.....66555444321
....555554443321
..55544544433210
.65433444332210.
6545543443221...
5455443244321...
555002253221....
544002243210....
44332232321.....
.443322221......
.33332222.......
...322110.......
....0000........
""")
for n in WRAPS: det(n)
det("wrap_1","u4 5,11 9,10","u3 6,11 8,13 9,13","C4 11,11")
det("wrap_2","u4 7,10 11,11 9,13","u3 8,10 11,9","u4 6,7")
det("wrap_3","u4 5,8 9,7","u3 6,8 4,9")
det("wrap_4","u4 9,3 12,4 7,5 10,8","u3 10,3 8,5 12,5")
# 5: from the side: the far edge of the tortilla shows behind the filling
meal("taco_5","""
................
.......iiW......
....WiiiiiGii...
...iiiGiiWiiiG..
..hiGiiihhiiWih.
.hiiihhhhhhhiiGh
.hWihhhhhhhhhiih
hiihhhhhhhhhhhWh
hiGhhhhhhhhhhhih
hihhhhhhhhhhhhhh
hhhhhhhhhhhhhhhh
hhhhhhhhhhhhhhhh
.hhhhhhhhhhhhhh.
..hhhhhhhhhhhh..
""","""
................
.......534......
....45430542....
...530453253041.
..354320545320..
.35205666543202.
.341566655443110
2545666555444301
2436665555444310
3456655555444331
4556555554444321
4555555544443321
.44444444433211.
..000000000000..
""")
det("taco_5","u4 5,9 11,9 8,11","u3 6,9 12,9")
# 6: opened up, seen from above and a little to the side, lime beside it
meal("taco_6","""
................
.......hhhhhhh..
.....hhhhhhhhhh.
...hhhhiiWiihhhh
..hhhiiiiiiGihhh
.hhiiGiiWiiiihhh
.hiiiiiiiiGiihh.
hhiWiiGiiiiihhh.
hiiiiiiiWiiihh..
hiGiiWiiiiGihh..
hiiiiiiGiihhh...
hhiWiiiihhhhj...
hhhhhhhhhhhjjj..
.hhhhhhhhhjjjjj.
..hhhhhhh.WWWWWW
...........jjjj.
""","""
................
.......5555543..
.....555555433..
...5553542543321
..55353053144321
.555354305424321
.53530542534321.
.534553054203210
5430430453203210
54453054304210..
5304305424321...
5532430233210...
5555544443210...
.4444433321.....
..0000000.......
................
""")
# 7: a pair of small street tacos
meal("taco_7","""
.........iiW....
.......iiiiGii..
......iWiiiiiWh.
.....iiGhhhhiiih
.....iihhhhhhiGh
....hihhhhhhhhih
....hhhhhhhhhhhh
...iiWihhhhhhhhh
.iiiGiiiihhhhhhh
.iiWhhhiGihhhhh.
iGihhhhhiihhhh..
iihhhhhhhWih....
hhhhhhhhhiih....
hhhhhhhhhhhh....
.hhhhhhhhhh.....
..hhhhhhhh......
""","""
.........534....
.......5305453..
......535430542.
.....53456554302
.....50566554421
....245665554431
....556655544331
...5325555444321
.53054205444321.
.5455542432210..
543665543021....
535665554320....
456655554431....
455555444321....
.44444433210....
..00000000......
""")
# 8: from the front, looking into the fold
meal("taco_8","""
................
.....GiiWG......
...iiWiiGiiW....
.hhiGiiWiiGiihh.
hhhiiWiiGiiWihhh
hhhGiiiiiWiiGhhh
hhhiiGiWiiGiihhh
hhhhWiiiGiiihhhh
.hhhiiGiiiWihhh.
.hhhhiiWiGihhhh.
..hhhhiiiihhhh..
..hhhhhhhhhhhh..
...hhhhhhhhhh...
.....hhhhhh.....
""","""
................
................
................
.54..........42.
564..........421
564..........421
564..........421
5554........4421
.543........421.
.5543......4321.
..5544....4321..
..455555444321..
...3444443321...
.....000000.....
""")
for n in ("taco_6","taco_7","taco_8"): det(n)
det("taco_6","u4 1,12 6,13 14,4","u3 2,12 9,1","j0 10,13 14,13 11,15 14,15 11,12","j5 12,12 12,13","j2 13,12")
det("taco_7","u4 3,12 7,13 9,5 13,7","u3 4,12 10,5")
det("taco_8","u4 4,11 12,9 1,6","u3 5,11")
# softer meat: only the gaps between lumps are dark
for n in ("taco_5","taco_6","taco_7"):
    f,t=I[n]; I[n]=(f,["".join({"0":"2","2":"1"}.get(c,c) if f[y][x]=="i" else c for x,c in enumerate(r)) for y,r in enumerate(t)])
det("wrap_2","u4 7,10 11,11 9,13","u3 8,10 11,9","u4 6,7","L1 6,3 6,4 7,4","L2 7,3","L1 2,11","L2 2,12")
det("wrap_4","u4 9,3 12,4 7,5 10,8","u3 10,3 8,5 12,5","L1 3,10 4,10","L2 3,9 4,9")
# lime wedge: cut side up, rind below
f,t=I["taco_6"]; f=[list(r) for r in f]; t=[list(r) for r in t]
for y in range(11,16):
    for x in range(9,16):
        if f[y][x] in "jW": f[y][x]="."; t[y][x]="."
for y,x0,q,tt in ((12,9,"jjjjjjj","1555550"),(13,9,"jjjjjjj","1353530"),(14,10,"jjjjj","14440"),(15,11,"jjj","000")):
    for k,c in enumerate(q): f[y][x0+k]=c; t[y][x0+k]=tt[k]
I["taco_6"]=(["".join(r) for r in f],["".join(r) for r in t])
det("taco_6","u4 1,12 6,13 14,4","u3 2,12 9,1")
if __name__=="__main__":
    from PIL import Image; from show import sheet
    ic="resource_pack/textures/items/mcrpg_"
    d={n:build(n) for n in WRAPS+TACOS}; d["beef_taco"]=Image.open(ic+"beef_taco.png").convert("RGBA"); d["lamb_wrap"]=Image.open(ic+"lamb_wrap.png").convert("RGBA")
    sheet(d,"/tmp/r.png",5,14)
