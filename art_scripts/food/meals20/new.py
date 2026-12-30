"""20 more meals (John: "do all of them rn"), in the same three passes and with the same light as the 29 that are in."""
from meals import meal, det, build, R, I
R.update({k:v.split() for k,v in {
 "S":"#8a2f17 #cf5c34 #b84f2a #e0713f #f08a55 #f8a877 #ffd0ac","N":"#1c0d06 #3f2113 #331a0e #4c2917 #5f3520 #77462c #a06a48","x":"#3c060a #7e1118 #6a0d14 #961820 #b0242c #cc3c40 #ee7a70",
 "D":"#4a1d0c #a04a20 #8a3c18 #b65c2b #cf7038 #e08a50 #f6b98a","e":"#8a3448 #cf6a80 #c05c72 #de8496 #f0a2b0 #fac2cc #ffe6ea","A":"#5a2a06 #a85a12 #96500e #b86a18 #cf8424 #e6a440 #ffd68a",
 "J":"#4a4a18 #7f8230 #6f7228 #909438 #a6aa4c #bec268 #dde09a","n":"#15110f #2b2422 #241d1b #352d2a #443a36 #5a4e49 #7d7069","f":"#7a5c22 #c89a3e #b88a34 #d8ae52 #e8c46c #f4d98c #fff0c0",
}.items()})
def bowl(n,top):
    t=top.strip("\n").split("\n"); assert len(t)==11,(n,len(t)); meal(n,"\n".join(["."*16]+t[:10]+["..wwwwwwwwwwww..","...wwwwwwwwww...","....wwwwwwww....","......wwww......"]))
def plate(n,top,m="p"):
    t=top.strip("\n").split("\n"); assert len(t)==13,(n,len(t)); meal(n,"\n".join([*t,"...mmmmmmmmmm...".replace("m",m)]))
# ---- handhelds
meal("rib_sandwich","""
................
................
...BBBBBBBBB....
..BBBBBBBBBBBB..
.BBBBBBBBBBBBBB.
.BBBBBBBBBBBBBB.
.OOOOOOOOOOOOOO.
l.dddddddddddd.l
lldddddddddddddl
.dddddddddddddd.
ll.dddddddddd.ll
l.BBBBBBBBBBBB.l
..BBBBBBBBBBBB..
...BBBBBBBBBB...
""")
det("rib_sandwich","B6 5,3 8,2 10,4","v3 3,6 7,6 11,6","d6 3,7 6,8 10,7","d2 4,8 4,9 7,8 7,9 10,8 10,9","L4 5,6 9,6 13,6","L5 2,6")
meal("spicy_wings","""
................
..........ll....
...ll....sslll..
...llss.ssss....
....ssssssss....
...ssssssssssss.
..ssssssssssssss
..sssss.ssssssll
.sssssssssssss.l
cccccccccccccccc
XccXXccXXccXXccX
.ccXXccXXccXXcc.
.XXccXXccXXccXX.
..XccXXccXXccX..
...cccccccccc...
""")
det("spicy_wings","s0 7,5 7,6 11,6 11,5 6,7 12,8","s6 5,5 9,4 13,6 4,7","G4 6,4 10,6 3,7")
meal("calamari_wrap","""
.........zzz....
.......zzz.zz...
...zzz.z.zzzz...
..zz.zzzLzz.zL..
..z...zzzz..zzz.
..zz.zzLLzzzLLzb
...LzzLLRLLLRLbb
...bbLLbbbLbbbbb
...bbbbbbbbbbbb.
....bbbbbbbbbb..
....bbbbbbbbb...
.....bbbbbbb....
.....bbbbbb.....
......bbbb......
......bbb.......
""")
det("calamari_wrap","B4 6,9 10,9 8,12","b3 5,10 9,11","R4 4,5")
meal("camel_burger","""
................
.....BBBBBB.....
...BBBBBBBBBB...
..BBBBBBBBBBBB..
.BBBBBBBBBBBBBB.
.CCCCCCCCCCCCCC.
.CMMCMMMCCMMMCM.
MMMMMMMMMMMMMMMM
yyyyyyMMMMyyyyyM
.MMMMMMMMMMMMMMM
MMMyyyyyyyMMMMM.
MMMMMMMMMMMMMMMM
.BBBBBBBBBBBBBB.
..BBBBBBBBBBBB..
""")
det("camel_burger","b5 5,2 8,3 11,2 7,1 4,4 10,4")
meal("tongue_taco","""
................
......OG.H......
....HHHHHHOG....
...OHHGHHHHHHO..
..HHHHhhhhhHHHG.
.HHhhhhhhhhhhHHH
.HhhhhhhhhhhhhHH
.hhhhhhhhhhhhhhH
hhhhhhhhhhhhhhhH
hhhhhhhhhhhhhhh.
hhhhhhhhhhhhhh..
.hhhhhhhhhhhh...
...hhhhhhhh.....
""")
det("tongue_taco","B4 4,8 8,7 11,9 6,10","B3 5,8 9,7 10,9","R4 7,3 10,3 3,5","H2 5,3 8,4 12,4 9,2")
# ---- bowls
bowl("turtle_soup","""
................
................
................
................
......GGG.......
.....GGGGG.vv...
...vJGcccGJJJv..
..vJJGcccGJTTJv.
..vJcccGJJJTTJw.
..wwccJJJOOJJww.
..wwwwwwwwwwww..
""".replace("v.\n","v.\n"))
det("turtle_soup","J6 4,8 10,7","l5 7,7")
bowl("llama_stew","""
................
................
......MMMM......
....MMMMMMMM....
...MMllMllMM....
...MMMlllMMMkY..
...MMllMllMMYYY.
..vMMMMMMMMMYYL.
..wuPPuMMuuYYLw.
..wwPPPuuuPPww..
..wwwwwwwwwwww..
""")
det("llama_stew","G5 6,9 10,9","k4 5,4 7,4 11,5","o4 9,9")
bowl("bear_chili","""
.............l..
............lll.
...........lll..
......g...ll....
....gggggll.....
...ggggggg.gg...
..dggggggdgggg..
..dddgggddTTggd.
..wddddRRdTTddw.
..wwddRRddddddw.
..wwwwwwwwwwww..
""")
det("bear_chili","G5 6,9 11,9","C5 4,8 9,10","d6 4,9")
bowl("braised_shank","""
................
................
.....qqqqqq.....
...qqqMMMMqqq...
..qMMMlllMMMMq..
..qMMllyyllMMq..
..qMMMlllMMMMq..
..WqqMMMMMMqqW..
..WWWqqqqqqTTW..
..wwWWWWWWTTww..
..wwwwwwwwwwww..
""")
bowl("seafood_rice","""
................
................
....zzz..SSS....
...zz.zzSSSSS...
...z...zSSSSSS..
..fzz.zzffSSSf..
..ffzzzfTTfffff.
..fffffffTTfGff.
..wfGfzzffffffw.
..wwffzzffffTww.
..wwwwwwwwwwww..
""")
det("seafood_rice","f1 5,5 6,5 4,5","S6 9,5 11,4","W5 3,8 8,8 12,7")
# ---- plates
plate("tourtiere","""
................
................
..........bbb...
.......BBBBBbb..
.....BBBBBBBBbb.
...BBBBBBBBBBBb.
.BBBBBBBBBBBBBbb
bBBBBBBBBBBBBBbb
bbbbbbbBBBBBBbbb
bggggggbbbbbbbgb
bggggggggggggggb
pbbgggggggggggbp
ppbbbbbbbbbbbbpp
""")
det("tourtiere","v3 6,6 7,5 9,7 10,6","B6 7,3 4,6","P5 3,10 7,10 11,11 13,10 9,11","k5 5,9 9,10 12,10","g6 2,10 6,11")
plate("salmon_dinner","""
................
.....SSSSS......
...SSSSSSSS.....
..SSSSSSSSSS....
..SSScccSSSS....
.SSSS...SSSS....
.SSS....SSSSPP..
.SSS..PP.SSPPPP.
.SSS.PPPPSSPPPP.
..SSLPPPPLSPPPL.
pLSSLLPPLLSSLLLp
ppLLLLLLLLLLLLpp
.pppppppppppppp.
""")
det("salmon_dinner","S6 4,3 7,2 9,4 3,6 10,6","S1 1,5 1,6 2,3 3,2","k3 5,3 8,3 9,5","G4 7,8 12,7")
plate("horse_steak_and_fries","""
................
...........YY...
.........YY.YY..
.........YYYYYY.
...ccccc.YYYYYY.
.ccMMMMMcYYYYYY.
ccMMMMMMMYYYYYY.
cMMMMMMMMMYYYYY.
cMMMMMMMMMMYYYY.
.MMMMMMMMMMYYY..
pMMMMMMMMMMYYYpp
pp.MMMMMMMGGYppp
.ppppppppGGpppp.
""".replace("pp.MMM","pppMMM"))
det("horse_steak_and_fries","M0 5,6 4,7 3,8 8,7 7,8 6,9 5,10","M6 5,5 3,7","Y2 10,4 12,3 10,6 13,5 12,7","Y6 11,1 9,2 13,2")
plate("hoglin_barbecue","""
................
.l..l..l........
.l..l..l..l.....
.ll.ll.ll.l.....
.dddddddddll.YY.
.ddlddlddlddYYYL
.dlddlddlddYYYYL
.dlddlddldYYYYLL
.dlddlddldYYYLL.
.ddddddddYYYLL..
tddRRdddtYYLLttt
ttRRRRttttLttttt
.tRttttttttttt..
""",m="t")
det("hoglin_barbecue","u4 1,4 3,4 5,4 7,4","u5 2,4 6,4","d6 2,6 6,7","G5 2,10")
plate("nether_grill","""
................
.............q..
............q...
.........xxx....
........xxxxx...
.......xxxxx....
......MMMcx.....
.....MMMMM......
....sMMMM.......
...sssMM..ooo...
..sssss..ooooo..
nnqsssnnooooonnn
nqnnnnnnnnnnnnnn
""",m="n")
det("nether_grill","o6 10,10","C6 9,4 11,5","R3 9,11 12,10","u5 4,9 6,10")
plate("dunelatch_platter","""
................
.D............D.
.DD..........DD.
D.DD.DDDDDD.DD.D
DD.DDDDDDDDDD.DD
.DDDDDDDDDDDDDD.
D..DDccccccDD..D
DDDDccccccccDDDD
.DDDccccccccDDD.
D..DDccccccDD..D
DDpDDDDDDDDDDpDD
.LLLpDDDDDDpRRR.
.LLLLppppppRRpp.
""")
det("dunelatch_platter","D6 6,4 7,3","c3 7,7 8,8 6,8 9,7","G5 14,11")
plate("butchers_feast","""
.l..............
.ll...GG....n.n.
..ll.GG.GG.n.n.n
...lBBBGGG.kkkk.
...BHHHBGG.kkkkk
..BHHHHHBGkknnkk
..BHHHHHBckkkkk.
..BHHHHBccckkkY.
...BBBBcccccYYYL
.MMMMcccccccYYYL
tMMMMMMcccMYYYLt
ttMMMMMMMMMYYLtt
.tttttttttttttt.
""",m="t")
det("butchers_feast","H6 5,5","B5 5,3 3,5","c6 7,8")
# ---- sweets
meal("sugar_pie","""
................
................
................
................
....bbbbbbbb....
..bbAAAAAAAAbb..
.bAAAAAAAAAAAAb.
bAAAAAAAAAAAAAAb
bAAAAAAAAAAAAAAb
bbAAAAAAAAAAAAbb
tbbbAAAAAAAAbbbt
.tttbbbbbbbbttt.
..tttttttttttt..
...tttttttttt...
""")
det("sugar_pie","A6 5,6 6,6 4,7","A5 10,9 11,8 7,7","B4 5,4 8,4 3,5 12,5 1,6 0,8 15,8 1,9 14,9 3,10 6,11 9,11 12,10","t5 3,12 6,12 9,12 12,12")
meal("strawberry_ice_cream","""
................
.........XX.....
........XXXG....
....ee..XXGG....
...eeeeeXXee....
..eeeeeecccee...
..eeeeecccccee..
..eeeeeccccccc..
..eeeeeccccccc..
.ppeeeecccccpp..
..pppppppppppp..
...pppppppppp...
.....pppppp.....
.......pp.......
.....pppppp.....
""")
det("strawberry_ice_cream","X6 9,2","e6 4,5","R4 4,7 6,8 5,6","e3 9,7 11,8","u5 8,4")
meal("chocolate_cake","""
................
................
........XX......
.....NNNXXNNN...
...NNNNNNNNNNN..
..NNNNNNNNNNNNN.
.NNNNNNNNNNNNNN.
.gggNNNNNNNNNgg.
.ggggggggggggggg
.ccccccccccccccc
.ggggggggggggggg
.ggggggggggggggg
.NNNNNNNNNNNNNN.
.ppppppppppppppp
...pppppppppp...
""")
det("chocolate_cake","N6 6,4 5,5","X6 8,2","N5 11,4 9,5")
NAMES="rib_sandwich spicy_wings calamari_wrap camel_burger tongue_taco turtle_soup llama_stew bear_chili braised_shank seafood_rice tourtiere salmon_dinner horse_steak_and_fries hoglin_barbecue nether_grill dunelatch_platter butchers_feast sugar_pie strawberry_ice_cream chocolate_cake".split()
if __name__=="__main__":
    from show import sheet; assert len(NAMES)==20 and set(NAMES)==set(I),set(NAMES)^set(I); sheet({n:build(n) for n in NAMES},"/tmp/n.png",per=5,z=12)
