from lib import *; import r2; K=dict(D); D.clear()
P.update(dict(zip("ABCDE","#6f3a18 #a9622c #d39a5c #ebc994 #f7e3bd".split())))
D["cheeseA"]=K["cheeseA"]
d("cheeseC","""
................
...33333333.....
..355665545443..
..365655453442..
..3565545354421.
..3654453544421.
.r3545535443421.
rs355453444342qp
sr354534443442qp
.r354344434442p.
..35344434442421
..34444344422421
..23333332222r1.
...2srrqrrrq11..
....1srrrqp1....
......srp.......
""")
d("chickenB","""
................
.......33.......
......3dd33.....
.....3deddd3....
....3deedddd3...
...3deeddddcd3..
..3deedddddddc3.
.beeedddddddddcb
.bcccccccccccccb
JIIJIIIJJIIJIIHG
.CCCBCCCCBCCCBA.
CDDCBCDDCBCDDCBA
CDCCACDCCACDCCBA
.BBA.BBBA.BBBA..
.edddddddddddddb
.aaaaaaaaaaaaaa.
""")
def tri(n,crumb,layers,seed=0):
    ax,ay=10,0; g=[["."]*16 for _ in range(16)]
    for x in range(16):
        yt=6+round(x*2.4/15); up=round(6-(6-ay)*x/ax) if x<=ax else round(ay+(8-ay)*(x-ax)/(15-ax))
        for y in range(max(0,up),yt):
            g[y][x]="3" if y==up else crumb[0] if (y-up<=2 and x<9) else crumb[1] if x<12 else crumb[2]
        for i,l in enumerate(layers):
            if yt+i<16: g[yt+i][x]=l[x]
    D[n]=["".join(r) for r in g]
tri("chickenD","edc",["bddddddddddddcbb","JIIJIIIJJIIJIIHG",".CCCBCCCCBCCCBA.","CDDCBCDDCBCDDCBA","CDCCACDCCACDCCBA",".edddddddddddcb.",".aaaaaaaaaaaaa.."])
d("bltD","""
................
.......22.......
......2562......
.....256552.....
....25665542....
...2566555442...
..256655555442..
.23333333333321.
JIIJJIIIJJIIJIHG
.IVWVUHIIVWVUHG.
.TUVVUTTUVVUUTG.
NRONNNRONNNRONNL
MNMMNRNMMNRNMMNL
.LLLMMLLLMMLLLL.
.34444444444421.
.12222222222211.
""")
d("steakC","""
................
.........22222..
.......22565542.
.....2256655542.
....256655544jj.
...256555jjjlmkj
..25655jllmknmkj
.25554jlmnkjmkj.
.2554jllmnkjj21.
.254jlmkmkj4431.
.22jlmnkjj4431..
.jllmnkj44431...
.jkmmkj4431.....
.jkkkj331.......
..jjj11.........
""")
d("steakD","""
................
.........22222..
.......22565542.
.....2256655542.
....256655544jj.
...256555jj8lmkj
..25655jllj8nmkj
.25554jlmnkjjkjI
.2554j8lmmkjJIG.
.25jjjj8kkjII31.
.2jllmjjjjJG31..
.jlmnnkjJIG31...
.jkmmkjIIG31....
.jkkkjIG31......
..jjj111........
""")
d("cornC","""
................
................
.....222222222..
....24554444432.
...245zzzy5442g.
..2445zzyyx42hg.
.2445xyyyx432uhg
.223332x3322vuhg
.vuuuuvuuuvuuugf
.uuvuuuuuhuuhugf
.uhuuuvuuuuuuhg.
.huuhuuuuvuuhhf.
.3343334334333..
..222222222222..
""")
if __name__=="__main__": look(list(D),"r3.png")
